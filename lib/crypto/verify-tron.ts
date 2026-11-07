import {createHash} from 'node:crypto'
import {ERC20_TRANSFER_TOPIC,tokenUnits} from './verify-bep20'

export const TRON_USDT_CONTRACT='TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'
const ALPHABET='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
const SHA256=(input:Uint8Array)=>createHash('sha256').update(input).digest()

/** Decode Tron Base58Check, including double-SHA256 checksum and mainnet 0x41. */
export function tronHex(address:string):string|null {
 if(!/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(address))return null
 let n=0n
 for(const c of address){
  const digit=ALPHABET.indexOf(c)
  if(digit<0)return null
  n=n*58n+BigInt(digit)
 }
 let hex=n.toString(16)
 if(hex.length%2)hex='0'+hex
 if(hex.length!==50)return null
 const bytes=Buffer.from(hex,'hex')
 if(bytes[0]!==0x41)return null
 const check=SHA256(SHA256(bytes.subarray(0,21)))
 if(!Buffer.from(check.subarray(0,4)).equals(bytes.subarray(21)))return null
 return hex.slice(0,42).toLowerCase()
}

/** Encode a canonical TRON mainnet 21-byte hex address as Base58Check.
 * Used solely for read-only checks of historical public transfers.
 */
export function tronBase58FromHex(hex:string):string|null {
 if(!/^41[0-9a-fA-F]{40}$/.test(hex))return null
 const bytes=Buffer.from(hex,'hex')
 const checksum=SHA256(SHA256(bytes)).subarray(0,4)
 let n=BigInt('0x'+Buffer.concat([bytes,checksum]).toString('hex'))
 let out=''
 while(n>0n){
  const d=Number(n%58n)
  out=ALPHABET[d]+out
  n/=58n
 }
 const encoded='1'.repeat(Buffer.concat([bytes,checksum]).findIndex(b=>b!==0))+out
 return tronHex(encoded)===hex.toLowerCase()?encoded:null
}

export type TronIndexedTransfer={
 transaction_id:string
 block_timestamp:number
 to:string
 from?:string
 value:string
 type?:string
 token_info?:{address?:string;decimals?:number|string}
}
export type TronSolidityReceipt={
 id?:string
 blockNumber?:number
 blockTimeStamp?:number
 receipt?:{result?:string}
 log?:Array<{address:string;topics:string[];data:string}>
}
export type TronExpected={
 hash:string;address:string;amount:string
 indexed:TronIndexedTransfer
 receipt:TronSolidityReceipt|null
}
export type TronCheck=
 | {kind:'match';amountRaw:bigint;blockNumber:number;blockTime:string;logIndex:number}
 | {kind:'different_amount';blockNumber:number;blockTime:string;logIndex:number}
 | {kind:'ignore'}

const strip0x=(value:string)=>value.toLowerCase().replace(/^0x/,'')
const TX=/^[0-9a-f]{64}$/
const LOG_DATA=/^[0-9a-f]{64}$/

/** The indexer is discovery only. Confirm every relevant event against the
 * solidified TRON execution receipt and actual Transfer log before settling.
 */
export function verifyTronTransfer(input:TronExpected):TronCheck {
 const {hash,address,amount,indexed,receipt}=input
 const receiver=tronHex(address)
 const contract=tronHex(TRON_USDT_CONTRACT)
 if(!receiver||!contract||!receipt)return {kind:'ignore'}
 if(!TX.test(hash)||indexed.transaction_id.toLowerCase()!==hash||
    indexed.to!==address||indexed.type!=='Transfer'||
    indexed.token_info?.address!==TRON_USDT_CONTRACT||
    Number(indexed.token_info?.decimals)!==6||
    receipt.id?.toLowerCase()!==hash||
    receipt.receipt?.result!=='SUCCESS'||
    !Number.isSafeInteger(receipt.blockNumber)||Number(receipt.blockNumber)<=0||
    !Number.isSafeInteger(receipt.blockTimeStamp)||
    Math.abs(Number(receipt.blockTimeStamp)-indexed.block_timestamp)>3000)return {kind:'ignore'}
 let expected:bigint
 try{expected=tokenUnits(amount,6)}catch{return {kind:'ignore'}}
 const sourceValue=indexed.value
 if(!/^\d+$/.test(sourceValue))return {kind:'ignore'}
 const to20=receiver.slice(2)
 const contract20=contract.slice(2)
 for(let i=0;i<(receipt.log??[]).length;i++){
  const log=receipt.log![i]
  if(!log||log.topics?.length!==3)continue
  const logAddress=strip0x(log.address)
  const tokenAddress=logAddress.length===42&&logAddress.startsWith('41')?logAddress.slice(2):logAddress
  if(tokenAddress!==contract20||strip0x(log.topics[0])!==ERC20_TRANSFER_TOPIC.slice(2)||
     !/^[0-9a-f]{64}$/.test(strip0x(log.topics[2]))||
     !strip0x(log.topics[2]).endsWith(to20))continue
  const rawData=strip0x(log.data)
  if(!LOG_DATA.test(rawData))continue
  const raw=BigInt('0x'+rawData)
  if(raw.toString()!==sourceValue)continue
  const blockTime=new Date(Number(receipt.blockTimeStamp)).toISOString()
  const common={blockNumber:Number(receipt.blockNumber),blockTime,logIndex:i}
  if(raw===expected)return {kind:'match',amountRaw:raw,...common}
  return {kind:'different_amount',...common}
 }
 return {kind:'ignore'}
}
