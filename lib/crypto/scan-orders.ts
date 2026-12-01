import 'server-only'
import { getOutreachAdminClient } from '@/lib/outreach-server'
import { assertBscMainnet, assertPaymentRpcReady, checkoutContract, checkoutEnabled, PAYMENT_CONFIRMATIONS, rpc } from './server'
import { ERC20_TRANSFER_TOPIC, tokenUnits, verifyBep20Transfer, type TxReceipt } from './verify-bep20'

type TransferEvent = { transactionHash: string; logIndex: string; blockNumber: string }
type Pending = {
  id: string; receive_address_id: string; amount_usdt: number | string;
  start_block: number; scan_cursor: number | null; expires_at: string; created_at: string; status: string;
}
const SCAN_BATCH_BLOCKS = 100n // Small log queries reduce provider range-limit errors.
const blockHex = (value:bigint)=>'0x'+value.toString(16)
const recipientTopic = (address:string)=>'0x'+'0'.repeat(24)+address.slice(2).toLowerCase()

/** Never called from a customer request. Cron endpoint must authenticate with CRON_SECRET. */
export async function scanCryptoOrders() {
  if (!checkoutEnabled()) return { enabled:false, checked:0, settled:0 }
  const admin = getOutreachAdminClient()
  if (!admin) throw Error('Checkout backend database unavailable')
  // Orders beyond the 72-hour monitoring grace period must not remain
  // indefinitely in awaiting_payment. Never touch orders with payment evidence.
  // Expiration does not activate a license or settle a payment.
  const graceCutoff = new Date(Date.now()-72*60*60*1000).toISOString()
  const {data:staleOrders,error:staleError} = await admin.from('crypto_checkout_orders')
    .update({status:'expired'})
    .eq('status','awaiting_payment')
    .lt('expires_at',graceCutoff)
    .is('tx_hash',null)
    .is('paid_at',null)
    .select('id')
  if (staleError) throw Error('Unable to reconcile stale checkout orders')
  const staleExpired = staleOrders?.length ?? 0
  // Fetch work before contacting the RPC. Most runs have no payable orders.
  const {data:orders,error} = await admin.from('crypto_checkout_orders')
    .select('id,receive_address_id,amount_usdt,start_block,scan_cursor,expires_at,created_at,status')
    .in('status',['awaiting_payment','expired']).gte('expires_at',graceCutoff)
    .order('created_at',{ascending:true}).limit(5)
  if (error) throw Error('Unable to load pending checkout orders')
  if (!orders?.length) {
    // Keep a low-frequency payment-readiness canary so provider outages are
    // still detected before new purchases, without probing every two minutes.
    if (Math.floor(Date.now() / 60_000) % 30 === 0) await assertPaymentRpcReady()
    return { enabled:true, checked:0, settled:0, staleExpired }
  }
  const head = await assertBscMainnet()
  if (head < BigInt(PAYMENT_CONFIRMATIONS)) return { enabled:true, checked:0, settled:0, staleExpired }
  const finalizedHead = head - BigInt(PAYMENT_CONFIRMATIONS - 1)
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
    const end = start + SCAN_BATCH_BLOCKS - 1n > finalizedHead
      ? finalizedHead : start + SCAN_BATCH_BLOCKS - 1n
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
        expectedLogIndex:Number(BigInt(event.logIndex)),
      })
      if (!verified.ok || verified.logIndex !== Number(BigInt(event.logIndex)) || verified.blockNumber < BigInt(order.start_block)) continue
      const block=await rpc<{timestamp:string}|null>('eth_getBlockByNumber',[receipt?.blockNumber,false])
      if (!block?.timestamp) throw Error('Missing blockchain timestamp')
      const blockTime = new Date(Number(BigInt(block.timestamp))*1000)
      if (Number.isNaN(blockTime.getTime())) throw Error('Invalid blockchain timestamp')
      if (blockTime.getTime() < Date.parse(order.created_at) ||
          blockTime.getTime() > Date.parse(order.expires_at)) {
        const {error:reviewError}=await admin.from('crypto_checkout_orders')
          .update({status:'review',tx_hash:event.transactionHash.toLowerCase()})
          .eq('id',order.id).in('status',['awaiting_payment','expired'])
        if (reviewError) throw Error('Unable to record late crypto payment for review')
        paid=true
        break
      }
      const {data:settledNow,error:settleError} = await admin.rpc('checkout_settle_verified_bep20',{
        p_order_id:order.id,p_tx_hash:event.transactionHash,
        p_log_index:verified.logIndex,p_block_number:Number(verified.blockNumber),
        p_amount_raw:verified.amountRaw.toString(),p_block_time:blockTime.toISOString(),
      })
      if (settleError) {
        // The order stays pending for manual investigation. Never consume the event silently.
        console.error('BULLION crypto settlement needs review',{orderId:order.id,code:settleError.code})
        const {error:reviewError}=await admin.from('crypto_checkout_orders')
          .update({status:'review',tx_hash:event.transactionHash.toLowerCase()})
          .eq('id',order.id).in('status',['awaiting_payment','expired'])
        if (reviewError) throw Error('Unable to flag crypto order for review')
        paid=true // Do not advance the cursor or reissue the address.
        break
      }
      if (settledNow === true) settled++
      paid=true
      break
    }
    if (!paid) {
      const {error:updateError}=await admin.from('crypto_checkout_orders')
        .update({scan_cursor:Number(end+1n)})
        .eq('id',order.id).in('status',['awaiting_payment','expired'])
      if (updateError) throw Error('Unable to advance crypto scanning cursor')
    }
  }
  return {enabled:true,checked,settled,staleExpired}
}
