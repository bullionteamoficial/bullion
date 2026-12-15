import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as direct from '../app/api/checkout/route'
import * as tron from '../app/api/checkout/tron/route'

const read=(path:string)=>readFileSync(path,'utf8')
for(const [name,route] of [['direct',direct],['tron',tron]] as const){
  test(name+' is gone for both new orders and stale clients',async()=>{
    for(const handler of [route.GET,route.POST]){
      const result=await handler()
      assert.equal(result.status,410)
      assert.equal(result.headers.get('cache-control'),'no-store')
      assert.deepEqual(await result.json(),{error:'checkout_retired',provider:'NOWPayments'})
    }
  })
}

test('license and upgrade panels offer only the shared NOWPayments selector',()=>{
  for(const path of ['components/crypto-checkout-panel.tsx','components/upgrade-request-modal.tsx']){
    const ui=read(path)
    assert.match(ui,/<NowPaymentsCheckout/)
    assert.doesNotMatch(ui,/fetch\(|bep20Available|tronAvailable|receive_address|amount_usdt/)
  }
  const ui=read('components/nowpayments-checkout.tsx')
  assert.ok(ui.includes("'/api/checkout/nowpayments?purpose='"))
  for(const currency of ['btc','eth','usdtbsc','usdterc20','usdttrc20'])assert.ok(ui.includes("['"+currency+"'"))
  assert.ok(ui.includes('type="radio"'))
  assert.ok(ui.includes('!currency||!consent'))
  assert.ok(ui.includes('!previous&&!active'))
  assert.ok(ui.includes('expectedPrice:price'))
  assert.ok(ui.includes('remaining>0'))
  assert.doesNotMatch(ui,/Other cryptocurrencies|Otras criptomonedas|0,99 USDT/)
})

test('legacy overlap is read-only and price changes require a new decision',()=>{
  const route=read('app/api/checkout/nowpayments/route.ts')
  const server=read('lib/crypto/nowpayments-order-server.ts')
  assert.ok(route.includes('previousPayment(admin,user.id)'))
  assert.ok(route.includes('input.expectedPrice!==amount'))
  assert.ok(route.includes('welcomeEligible(user.id)'))
  const guard=server.slice(server.indexOf('export async function previousPayment('))
  assert.ok(guard.includes("from('crypto_checkout_orders')"))
  assert.ok(guard.includes("from('crypto_tron_orders')"))
  assert.doesNotMatch(guard,/\.update\(|\.insert\(|amount_usdt|pay_address/)
})
