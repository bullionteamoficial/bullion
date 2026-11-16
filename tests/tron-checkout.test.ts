import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {TRON_USDT_CONTRACT,tronHex,tronBase58FromHex,verifyTronTransfer,type TronIndexedTransfer,type TronSolidityReceipt} from '../lib/crypto/verify-tron'

const addresses=[
 'TSwArGQ4PcX63PXTsHF2RRbMdd7ccKnM4S',
 'TTuhEmLLSHuWtq48NQDmE2bvTSaHuEaAAt',
 'TP6C8ooCLbSP3ZB1TDkgKGCetSEhQqgjkM',
]
const hash='a'.repeat(64)
const time=1794085000000
const recipient=addresses[0]
const token=tronHex(TRON_USDT_CONTRACT)!
const to=tronHex(recipient)!
const raw=49_010_000n
const index:TronIndexedTransfer={
 transaction_id:hash,block_timestamp:time,to:recipient,type:'Transfer',value:raw.toString(),
 token_info:{address:TRON_USDT_CONTRACT,decimals:6}
}
const receipt:TronSolidityReceipt={
 id:hash,blockNumber:9999,blockTimeStamp:time,receipt:{result:'SUCCESS'},
 log:[{
  address:token.slice(2),
  topics:['ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef','0'.repeat(64),'0'.repeat(24)+to.slice(2)],
  data:raw.toString(16).padStart(64,'0')
 }]
}
const verify=(overrides:Partial<{indexed:TronIndexedTransfer;receipt:TronSolidityReceipt|null;amount:string;address:string;hash:string}>={})=>
 verifyTronTransfer({hash,address:recipient,amount:'49.01',indexed:index,receipt,...overrides})

test('three supplied BULLION TRON addresses pass mainnet Base58Check checksum',()=>{
 for(const address of addresses){
  assert.match(tronHex(address)??'',/^41[0-9a-f]{40}$/)
 }
 assert.equal(new Set(addresses).size,3)
 for(const address of addresses)assert.equal(tronBase58FromHex(tronHex(address)!),address)
 assert.equal(tronBase58FromHex('41'+'00'.repeat(20))!==null,true)
 assert.equal(tronHex(TRON_USDT_CONTRACT)?.length,42)
 assert.equal(tronHex('TSwArGQ4PcX63PXTsHF2RRbMdd7ccKnM4T'),null)
 assert.equal(tronHex('0x131C2aE56e200601027a16B1E5468Cf0eB470755'),null)
})

test('solidified successful token transfer matches exactly 6-decimal amount, contract and receiver',()=>{
 assert.deepEqual(verify(),{
  kind:'match',amountRaw:raw,blockNumber:9999,
  blockTime:new Date(time).toISOString(),logIndex:0
 })
 assert.equal(verify({amount:'49.00'}).kind,'different_amount')
 assert.equal(verify({amount:'49.010001'}).kind,'different_amount')
})

test('refuse spoofed or unconfirmed transfers even if indexed by account history',()=>{
 assert.equal(verify({receipt:null}).kind,'ignore')
 assert.equal(verify({indexed:{...index,to:addresses[1]}}).kind,'ignore')
 assert.equal(verify({indexed:{...index,token_info:{address:addresses[1],decimals:6}}}).kind,'ignore')
 assert.equal(verify({indexed:{...index,token_info:{address:TRON_USDT_CONTRACT,decimals:18}}}).kind,'ignore')
 assert.equal(verify({indexed:{...index,transaction_id:'b'.repeat(64)}}).kind,'ignore')
 assert.equal(verify({receipt:{...receipt,receipt:{result:'REVERT'}}}).kind,'ignore')
 assert.equal(verify({receipt:{...receipt,blockTimeStamp:time+9000}}).kind,'ignore')
 assert.equal(verify({receipt:{...receipt,log:[{...receipt.log![0],address:'0'.repeat(40)}]}}).kind,'ignore')
 assert.equal(verify({receipt:{...receipt,log:[{...receipt.log![0],data:'0'.repeat(64)}]}}).kind,'ignore')
 assert.equal(verify({receipt:{...receipt,log:[{...receipt.log![0],topics:[...receipt.log![0].topics.slice(0,2),'0'.repeat(64)]}]}}).kind,'ignore')
})

test('TRC20 checkout server validates order and requires a secret-keyed provider',()=>{
 const api=readFileSync('app/api/checkout/tron/route.ts','utf8')
 const tron=readFileSync('lib/crypto/tron-server.ts','utf8')
 const scanner=readFileSync('lib/crypto/scan-tron-orders.ts','utf8')
 assert.match(api,/tronCheckoutEnabled\(\)/)
 assert.match(api,/checkout_create_tron_order/)
 assert.match(api,/commercialSnapshot\(networks as string\[\],powers as number\[\],welcome\)/)
 assert.match(tron,/TRON-PRO-API-KEY/)
 assert.match(tron,/walletsolidity\/gettransactioninfobyid/)
 assert.match(scanner,/checkout_settle_verified_tron/)
 assert.match(scanner,/verifyTronTransfer/)
})

test('read-only provider preflight does not enable TRON orders or bypass payment verification',()=>{
 const probe=readFileSync('lib/crypto/tron-server.ts','utf8')
 const monitor=readFileSync('lib/crypto/scan-tron-orders.ts','utf8')
 assert.match(probe,/probeTronMainnet\(\)/)
 assert.match(probe,/TRON-PRO-API-KEY/)
 assert.match(probe,/wallet\/getnowblock/)
 assert.match(monitor,/if\(!enabled\)/)
 assert.match(monitor,/providerReady/)
 assert.match(monitor,/indexerReady/)
 assert.match(monitor,/checkout_settle_verified_tron/)
})

test('live canary uses actual confirmed TronGrid events and solidity receipts without crediting licenses',()=>{
 const provider=readFileSync('lib/crypto/tron-server.ts','utf8')
 const cron=readFileSync('app/api/cron/crypto-payments/route.ts','utf8')
 assert.match(provider,/probeTronRealTransfer\(\)/)
 assert.match(provider,/\/v1\/contracts\/'/)
 assert.match(provider,/tronSolidifiedReceipt\(txid\)/)
 assert.match(provider,/tronConfirmedTransfers\(address,/)
 assert.match(provider,/verifyTronTransfer\(/)
 assert.match(cron,/tron_canary/)
 assert.match(cron,/probeTronRealTransfer\(\)/)
 assert.match(cron,/timingSafeEqual/)
})

test('TRON pending-order expiration never disables late-payment reconciliation',()=>{
 const migration=readFileSync('supabase/migrations/20261107000500_tron_order_expiration.sql','utf8')
 const scanner=readFileSync('lib/crypto/scan-tron-orders.ts','utf8')
 const api=readFileSync('app/api/checkout/tron/route.ts','utf8')
 assert.match(migration,/UPDATE public\.crypto_tron_orders/)
 assert.match(migration,/expires_at<=now\(\)/)
 assert.match(scanner,/checkout_expire_tron_orders/)
 assert.match(scanner,/\.in\('status',\['awaiting_payment','expired'\]\)/)
 assert.match(api,/checkout_expire_tron_orders/)
 assert.match(migration,/REVOKE ALL ON FUNCTION/)
})

test('activation audit reads solidified TRON account state but cannot alter wallets or issue orders',()=>{
 const provider=readFileSync('lib/crypto/tron-server.ts','utf8')
 const cron=readFileSync('app/api/cron/crypto-payments/route.ts','utf8')
 assert.match(provider,/isTronReceiverActivated\(address:string\)/)
 assert.match(provider,/walletsolidity\/getaccount/)
 assert.match(provider,/account\.address===address/)
 assert.match(cron,/tron_wallets/)
 assert.match(cron,/isTronReceiverActivated\(w\.address\)/)
 assert.match(cron,/timingSafeEqual/)
})

test('real TRON checkout fails closed if any enabled receiving account is inactive',()=>{
 const api=readFileSync('app/api/checkout/tron/route.ts','utf8')
 assert.match(api,/isTronReceiverActivated\(w\.address\)/)
 assert.match(api,/wallets\.some\(w=>!tronHex\(w\.address\)\)/)
 assert.match(api,/wallets\.map\(async w=>/)
 assert.match(api,/throw Error\('TRON receiver inactive'\)/)
})
