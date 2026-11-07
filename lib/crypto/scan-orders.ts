import 'server-only'
import { getOutreachAdminClient } from '@/lib/outreach-server'
import { assertBscMainnet, checkoutContract, checkoutEnabled, PAYMENT_CONFIRMATIONS, rpc } from './server'
import { ERC20_TRANSFER_TOPIC, tokenUnits, verifyBep20Transfer, type TxReceipt } from './verify-bep20'

type TransferEvent = { transactionHash: string; logIndex: string; blockNumber: string }
type Pending = {
  id: string; receive_address_id: string; amount_usdt: number | string;
  start_block: number; scan_cursor: number | null; expires_at: string;
}
const blockHex = (value:bigint)=>'0x'+value.toString(16)
const recipientTopic = (address:string)=>'0x'+'0'.repeat(24)+address.slice(2).toLowerCase()

/** Never called from a customer request. Cron endpoint must authenticate with CRON_SECRET. */
export async function scanCryptoOrders() {
  if (!checkoutEnabled()) return { enabled:false, checked:0, settled:0 }
  const admin = getOutreachAdminClient()
  if (!admin) throw Error('Checkout backend database unavailable')
  const head = await assertBscMainnet()
  if (head < BigInt(PAYMENT_CONFIRMATIONS)) return { enabled:true, checked:0, settled:0 }
  const finalizedHead = head - BigInt(PAYMENT_CONFIRMATIONS - 1)
  const {data:orders,error} = await admin.from('crypto_checkout_orders')
    .select('id,receive_address_id,amount_usdt,start_block,scan_cursor,expires_at')
    .eq('status','awaiting_payment').gte('expires_at',new Date().toISOString())
    .order('created_at',{ascending:true}).limit(5)
  if (error) throw Error('Unable to load pending checkout orders')
  let checked=0,settled=0
  for (const order of (orders ?? []) as Pending[]) {
    if (!order.receive_address_id) continue
    const {data:receiver,error:receiverError} = await admin.from('crypto_receive_addresses')
      .select('address,token_contract,is_enabled').eq('id',order.receive_address_id).maybeSingle()
    if (receiverError || !receiver || !receiver.is_enabled ||
        receiver.token_contract.toLowerCase()!==checkoutContract()) continue
    const start=BigInt(order.scan_cursor ?? order.start_block)
    if (start > finalizedHead) continue
    // Bounded scan protects RPC quotas and cron duration. A later run resumes.
    const end = start+499n > finalizedHead ? finalizedHead : start+499n
    const events = await rpc<TransferEvent[]>('eth_getLogs',[{
      address:checkoutContract(),
      fromBlock:blockHex(start),
      toBlock:blockHex(end),
      topics:[ERC20_TRANSFER_TOPIC,null,recipientTopic(receiver.address)],
    }])
    checked++
    let paid=false
    for (const event of events) {
      const receipt=await rpc<TxReceipt | null>('eth_getTransactionReceipt',[event.transactionHash])
      const verified=verifyBep20Transfer(receipt,head,{
        txHash:event.transactionHash,
        tokenContract:checkoutContract(),
        receiveAddress:receiver.address,
        amountRaw:tokenUnits(String(order.amount_usdt),18),
        tokenDecimals:18,
        minConfirmations:PAYMENT_CONFIRMATIONS,
      })
      if (!verified.ok || verified.logIndex !== Number(BigInt(event.logIndex)) || verified.blockNumber < BigInt(order.start_block)) continue
      const {error:settleError} = await admin.rpc('checkout_settle_verified_bep20',{
        p_order_id:order.id,p_tx_hash:event.transactionHash,
        p_log_index:verified.logIndex,p_block_number:Number(verified.blockNumber),
        p_amount_raw:verified.amountRaw.toString(),
      })
      if (settleError) {
        // The order stays pending for manual investigation. Never consume the event silently.
        console.error('BULLION crypto settlement needs review',{orderId:order.id,code:settleError.code})
        const {error:reviewError}=await admin.from('crypto_checkout_orders')
          .update({status:'review',tx_hash:event.transactionHash.toLowerCase()})
          .eq('id',order.id).eq('status','awaiting_payment')
        if (reviewError) throw Error('Unable to flag crypto order for review')
        paid=true // Do not advance the cursor or reissue the address.
        break
      }
      settled++
      paid=true
      break
    }
    if (!paid) {
      const {error:updateError}=await admin.from('crypto_checkout_orders')
        .update({scan_cursor:Number(end+1n)})
        .eq('id',order.id).eq('status','awaiting_payment')
      if (updateError) throw Error('Unable to advance crypto scanning cursor')
    }
  }
  return {enabled:true,checked,settled}
}
