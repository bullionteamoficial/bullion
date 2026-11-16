import 'server-only'
import {TRON_USDT_CONTRACT,tronHex,tronBase58FromHex,verifyTronTransfer,type TronIndexedTransfer,type TronSolidityReceipt} from './verify-tron'
import {ERC20_TRANSFER_TOPIC} from './verify-bep20'

/** A verified TronGrid mainnet API key is required before exposing TRC20 checkout. */
export function tronCheckoutEnabled():boolean {
 return process.env.BULLION_TRON_CHECKOUT_ENABLED==='true' &&
   Boolean(process.env.BULLION_TRON_API_KEY?.trim()) &&
   Boolean(process.env.BULLION_CRYPTO_CRON_SECRET?.trim())
}
const endpoint='https://api.trongrid.io'

async function tronRequest<T>(path:string,init?:RequestInit):Promise<T> {
 const key=process.env.BULLION_TRON_API_KEY?.trim()
 if(!key)throw Error('TRON API key missing')
 const result=await fetch(endpoint+path,{
  ...init,
  headers:{'Accept':'application/json','TRON-PRO-API-KEY':key,...init?.headers},
  cache:'no-store',signal:AbortSignal.timeout(12000)
 })
 if(!result.ok)throw Error('TRON API unavailable: '+result.status)
 const data=await result.json()
 if(!data||data.Error||data.success===false)throw Error('TRON provider returned an error')
 return data as T
}

/** Read-only probe; deliberately independent of the customer-checkout switch.
 * Called only from the secret-authenticated payment cron to validate the
 * newly configured TronGrid key BEFORE any real-money TRON order is allowed.
 */
export async function probeTronMainnet():Promise<{ready:boolean;blockHeight:number|null}> {
 if(!process.env.BULLION_TRON_API_KEY?.trim())return {ready:false,blockHeight:null}
 const result=await tronRequest<{blockID?:string;block_header?:{raw_data?:{number?:number;timestamp?:number}}}>(
  '/wallet/getnowblock',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}
 )
 const number=result.block_header?.raw_data?.number
 const timestamp=result.block_header?.raw_data?.timestamp
 if(!/^[0-9a-fA-F]{64}$/.test(result.blockID??'')||
    typeof number!=='number'||!Number.isSafeInteger(number)||number<=0||
    typeof timestamp!=='number'||!Number.isSafeInteger(timestamp)||
    Math.abs(Date.now()-timestamp)>10*60_000)
  return {ready:false,blockHeight:null}
 return {ready:true,blockHeight:Number(number)}
}

export async function assertTronProviderReady(address:string):Promise<void> {
 if(!process.env.BULLION_TRON_API_KEY?.trim()||!tronHex(address))
  throw Error('TRON API key or receive address missing')
 const data=await tronRequest<{success:boolean;data:unknown[]}>('/v1/accounts/'+address+'/transactions/trc20?'+
  new URLSearchParams({limit:'1',only_confirmed:'true',only_to:'true',contract_address:TRON_USDT_CONTRACT}))
 if(data.success!==true||!Array.isArray(data.data))throw Error('TRON API indexing unavailable')
}

export async function tronConfirmedTransfers(address:string,createdAt:string):Promise<TronIndexedTransfer[]> {
 if(!tronHex(address))throw Error('Invalid TRON receiver')
 const start=Math.max(0,Date.parse(createdAt)-3000)
 if(!Number.isSafeInteger(start))throw Error('Invalid order timestamp')
 const params=new URLSearchParams({
  limit:'200',only_confirmed:'true',only_to:'true',contract_address:TRON_USDT_CONTRACT,
  order_by:'block_timestamp,asc',min_timestamp:String(start),
 })
 const rows:TronIndexedTransfer[]=[]
 let fingerprint=''
 const seen=new Set<string>()
 for(let page=0;page<20;page++){
  if(fingerprint)params.set('fingerprint',fingerprint)
  const response=await tronRequest<{
    success:boolean;data:TronIndexedTransfer[];meta?:{fingerprint?:string}
   }>('/v1/accounts/'+address+'/transactions/trc20?'+params.toString())
  if(response.success!==true||!Array.isArray(response.data))throw Error('Invalid TRON indexer response')
  rows.push(...response.data)
  if(response.data.length<200||!response.meta?.fingerprint)return rows
  fingerprint=response.meta.fingerprint
  if(seen.has(fingerprint))throw Error('Repeated TRON index pagination token')
  seen.add(fingerprint)
 }
 throw Error('TRON transfer pagination cap reached; manual review required')
}

export async function tronSolidifiedReceipt(txid:string):Promise<TronSolidityReceipt|null> {
 if(!/^[0-9a-f]{64}$/.test(txid))return null
 const data=await tronRequest<TronSolidityReceipt>('/walletsolidity/gettransactioninfobyid',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({value:txid})
 })
 if(!data?.id||!data.receipt)return null
 return data
}

/** Read-only LIVE mainnet canary using a real historical USDT transfer.
 * It independently reconciles TronGrid's contract event feed, account history
 * and a solidified transaction receipt. It never creates an order or a license.
 * Only invoke through the existing secret-authenticated cron, on demand.
 */
export async function probeTronRealTransfer():Promise<{
 verified:boolean;eventsChecked:number;reason:string
}> {
 const params=new URLSearchParams({event_name:'Transfer',only_confirmed:'true',
  limit:'4',order_by:'block_timestamp,desc'})
 const events=await tronRequest<{success:boolean;data:Array<{
  transaction_id:string;block_timestamp:number
 }>}>('/v1/contracts/'+TRON_USDT_CONTRACT+'/events?'+params.toString())
 if(events.success!==true||!Array.isArray(events.data))
  throw Error('TRON contract event index unavailable')
 let checked=0
 const contract=tronHex(TRON_USDT_CONTRACT)?.slice(2)
 for(const event of events.data.slice(0,3)){
  const txid=event.transaction_id?.toLowerCase()
  if(!txid||!/^[0-9a-f]{64}$/.test(txid)||
      !Number.isSafeInteger(event.block_timestamp))continue
  const receipt=await tronSolidifiedReceipt(txid)
  if(!receipt||receipt.receipt?.result!=='SUCCESS'||receipt.id?.toLowerCase()!==txid)continue
  for(const log of receipt.log??[]){
   const emitted=log.address?.toLowerCase().replace(/^0x/,'')
   const emitted20=emitted?.startsWith('41')&&emitted.length===42?emitted.slice(2):emitted
   if(emitted20!==contract||log.topics?.length!==3||
      log.topics[0]?.toLowerCase().replace(/^0x/,'')!==ERC20_TRANSFER_TOPIC.slice(2)||
      !/^[a-fA-F0-9]{64}$/.test(log.topics[2]??'')||
      !/^[a-fA-F0-9]{64}$/.test(log.data??''))continue
   const address=tronBase58FromHex('41'+log.topics[2].slice(-40))
   if(!address)continue
   checked++
   // The actual account index must independently report the same transfer.
   const observed=await tronConfirmedTransfers(address,
     new Date(event.block_timestamp-3_000).toISOString())
   const indexed=observed.find(item=>item.transaction_id?.toLowerCase()===txid&&
       item.value===BigInt('0x'+log.data).toString()&&item.to===address)
   if(!indexed)continue
   const value=BigInt(indexed.value)
   const price=(value/1000000n).toString()+'.'+(value%1000000n).toString().padStart(6,'0')
   const result=verifyTronTransfer({
    hash:txid,address,amount:price,indexed,receipt
   })
   if(result.kind==='match'&&result.blockNumber>0)
    return {verified:true,eventsChecked:checked,reason:'solidified_usdt_event_reconciled'}
  }
 }
 return {verified:false,eventsChecked:checked,reason:'no_reconciled_mainnet_transfer'}
}

/** Returns an on-chain activation flag only; no balances, keys or signatures. */
export async function isTronReceiverActivated(address:string):Promise<boolean> {
 if(!tronHex(address))throw Error('Invalid TRON receiver')
 const account=await tronRequest<{address?:string}>('/walletsolidity/getaccount',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({address,visible:true})
 })
 return account.address===address
}
