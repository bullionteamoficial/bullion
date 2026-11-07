import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {PAYMENT_METHODS,isPaymentMethodImplemented,listPlannedMethods} from '../lib/crypto/payment-methods'

const read=(path:string)=>readFileSync(path,'utf8')

test('legacy USDT BEP20 remains the only implemented method',()=>{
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

test('legacy checkout has no route to non-BEP20 method while verification is unimplemented',()=>{
  const server=read('lib/crypto/server.ts')
  const checkout=read('app/api/checkout/route.ts')
  assert.match(server,/PAYMENT_CHAIN_ID = 56/)
  assert.match(checkout,/checkout_create_bep20_order/)
  assert.doesNotMatch(checkout,/crypto_payment_methods_v2/)
})

test('guide shows beginner video before optionally expanded detailed instructions',()=>{
  const guide=read('components/crypto-payment-guide.tsx')
  assert.match(guide,/youtube-nocookie\.com\/embed\/aFUTHk4621c/)
  assert.match(guide,/Pagá tu licencia con USDT en 3 pasos/)
  assert.match(guide,/Need more detail\? Open the complete guide/)
  assert.ok(guide.indexOf('VIDEO PARA PRINCIPIANTES') < guide.indexOf('<ol className="mt-9 space-y-4">'))
})
