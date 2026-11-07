import 'server-only'
import {TRON_USDT_CONTRACT,tronHex,type TronIndexedTransfer,type TronSolidityReceipt} from './verify-tron'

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
