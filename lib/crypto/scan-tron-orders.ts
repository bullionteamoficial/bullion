import 'server-only'
import {getOutreachAdminClient} from '@/lib/outreach-server'
import {tronConfirmedTransfers,tronSolidifiedReceipt,probeTronMainnet,assertTronProviderReady} from './tron-server'
import {verifyTronTransfer,tronHex} from './verify-tron'

type Pending={
 id:string;receiver_id:string;amount_usdt:string|number;created_at:string;expires_at:string;status:string
}

/** Server-only TRC20 scanner invoked by the existing cron, never by a browser.
 * Indexer events are NOT payment proofs: each candidate is independently checked
 * against a solidified, successful TRON execution receipt and raw Transfer event.
 */
export async function scanTronOrders():Promise<{enabled:boolean;checked:number;settled:number;reviews:number;providerReady:boolean;indexerReady:boolean}> {
 const enabled=process.env.BULLION_TRON_CHECKOUT_ENABLED==='true'
 if(!process.env.BULLION_TRON_API_KEY?.trim())return {enabled:false,checked:0,settled:0,reviews:0,providerReady:false,indexerReady:false}
 const admin=getOutreachAdminClient()
 if(!admin)throw Error('Missing TRON service database')
 let providerReady=false,indexerReady=false
 // A read-only, fail-closed preflight can run while public TRC20 orders are OFF.
 // It never creates an order, changes wallets, or credits customer licenses.
 if(!enabled){
   try {
     providerReady=(await probeTronMainnet()).ready
     if(providerReady){
       const {data:wallets,error:walletError}=await admin.from('crypto_payment_receivers_v2')
         .select('address').eq('payment_method_id','usdt-trc20').limit(1)
       if(!walletError&&wallets?.[0]){
         try {await assertTronProviderReady(wallets[0].address);indexerReady=true}
         catch {console.warn('BULLION TRON indexer preflight unavailable')}
       }
     }
   } catch {console.warn('BULLION TRON mainnet preflight unavailable')}
 }
 // Expire stale pending orders before reconciling them as late payments.
 // This preserves the 72-hour review window and the unique USDT amounts.
 const {error:expirationError}=await admin.rpc('checkout_expire_tron_orders')
 if(expirationError)throw Error('Could not expire stale TRON orders')
 const {data:orders,error}=await admin.from('crypto_tron_orders')
  .select('id,receiver_id,amount_usdt,created_at,expires_at,status')
  .in('status',['awaiting_payment','expired'])
  .gte('expires_at',new Date(Date.now()-72*60*60*1000).toISOString())
  .order('created_at',{ascending:true}).limit(3)
 if(error)throw Error('Could not read TRON orders')
 let checked=0,settled=0,reviews=0
 for(const order of (orders??[]) as Pending[]){
  const {data:receiver,error:receiverError}=await admin.from('crypto_payment_receivers_v2')
   .select('payment_method_id,address').eq('id',order.receiver_id).maybeSingle()
  // Receiver disabled is a CREATE-ORDER restriction. Never silently stop
  // checking an existing order just because its destination was disabled.
  if(receiverError||!receiver||receiver.payment_method_id!=='usdt-trc20'||!tronHex(receiver.address)){
    console.error('BULLION TRON receiver requires review',{orderId:order.id})
    continue
  }
  const events=await tronConfirmedTransfers(receiver.address,order.created_at)
  checked++
  for(const event of events){
   if(!/^[0-9a-fA-F]{64}$/.test(event.transaction_id))continue
   const txid=event.transaction_id.toLowerCase()
   const receipt=await tronSolidifiedReceipt(txid)
   const verified=verifyTronTransfer({
    hash:txid,address:receiver.address,amount:String(order.amount_usdt),
    indexed:event,receipt,
   })
   if(verified.kind==='ignore')continue
   const paidAt=Date.parse(verified.blockTime)
   if(!Number.isFinite(paidAt)||paidAt<Date.parse(order.created_at))continue
   const inTime=paidAt<=Date.parse(order.expires_at)
   if(verified.kind==='different_amount'||!inTime){
    const {error:reviewError}=await admin.from('crypto_tron_orders')
     .update({status:'review',tx_hash:txid})
     .eq('id',order.id).in('status',['awaiting_payment','expired'])
    if(reviewError)throw Error('TRON payment review status update failed')
    reviews++
    break
   }
   const {data:applied,error:settleError}=await admin.rpc('checkout_settle_verified_tron',{
    p_order_id:order.id,p_tx_hash:txid,p_log_index:verified.logIndex,
    p_block_number:verified.blockNumber,p_amount_raw:verified.amountRaw.toString(),
    p_block_time:verified.blockTime,
   })
   if(settleError){
    console.error('BULLION TRON settlement needs manual review',{orderId:order.id,code:settleError.code})
    const {error:reviewError}=await admin.from('crypto_tron_orders')
     .update({status:'review',tx_hash:txid})
     .eq('id',order.id).in('status',['awaiting_payment','expired'])
    if(reviewError)throw Error('Unable to flag TRON settlement review')
    reviews++
   }else if(applied===true)settled++
   break
  }
 }
 return {enabled,checked,settled,reviews,providerReady,indexerReady}
}
