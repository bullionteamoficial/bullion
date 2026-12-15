import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {PAYMENT_METHODS,isPaymentMethodImplemented,listPlannedMethods} from '../lib/crypto/payment-methods'

const read=(path:string)=>readFileSync(path,'utf8')

test('historical direct payment catalog preserves the legacy verifier',()=>{
  assert.equal(PAYMENT_METHODS['usdt-bep20'].implementation,'legacy-bep20')
  assert.equal(isPaymentMethodImplemented('usdt-bep20'),true)
  for(const m of listPlannedMethods()){
    assert.equal(m.implementation,'disabled')
    assert.equal(isPaymentMethodImplemented(m.id),false)
  }
  assert.equal(listPlannedMethods().length,4)
})

test('planned methods keep distinct, verified token/network configurations',()=>{
  assert.equal(PAYMENT_METHODS['usdt-trc20'].family,'tron')
  assert.equal(PAYMENT_METHODS['usdt-trc20'].decimals,6)
  assert.equal(PAYMENT_METHODS['usdt-erc20'].chainId,1)
  assert.equal(PAYMENT_METHODS['usdc-base'].chainId,8453)
  assert.equal(PAYMENT_METHODS['usdc-base'].symbol,'USDC')
  assert.equal(PAYMENT_METHODS['btc-bitcoin'].contract,null)
  assert.equal(PAYMENT_METHODS['btc-bitcoin'].addressType,'bitcoin')
})

test('direct checkout is retired regardless of legacy chain settings',()=>{
  const server=read('lib/crypto/server.ts')
  const checkout=read('app/api/checkout/route.ts')
  assert.match(server,/PAYMENT_CHAIN_ID = 56/)
  assert.doesNotMatch(checkout,/checkout_create_bep20_order/)
  assert.doesNotMatch(checkout,/crypto_payment_methods_v2/)
})

test('guide separates payment networks from licenses and never reuses old addresses',()=>{
  const guide=read('components/crypto-payment-guide.tsx')
  assert.match(guide,/Cómo pagar con NOWPayments/)
  assert.match(guide,/se eligen por separado/)
  assert.match(guide,/No reutilices direcciones/)
  assert.match(guide,/Never reuse an address/)
  assert.match(guide,/www.youtube.com\/watch/)
})
