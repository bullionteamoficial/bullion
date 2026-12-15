import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createHmac } from 'node:crypto'
import { createSandboxPayment, getSandboxStatus, sandboxCallback, sandboxEnabled, verifySandboxNotification } from '../lib/crypto/nowpayments-sandbox'

const config = { VERCEL_ENV: 'preview', NODE_ENV: 'production', BULLION_NOWPAYMENTS_SANDBOX_ENABLED: 'true', NOWPAYMENTS_SANDBOX_API_KEY: 'offline-fake-key', NOWPAYMENTS_SANDBOX_IPN_SECRET: 'offline-fake-ipn', VERCEL_URL: 'bullion-preview-test.vercel.app' }
const fixture = 'sandbox-only-12345678-1234-1234-1234-123456789abc'
const offlineSignature = (p: Record<string, unknown>) => createHmac('sha512', config.NOWPAYMENTS_SANDBOX_IPN_SECRET).update(JSON.stringify(Object.fromEntries(Object.keys(p).sort().map(k=>[k,p[k]])))).digest('hex')

test('sandbox is unavailable in production even if enabled', async () => {
  const env = {...config, VERCEL_ENV:'production'}
  assert.equal(sandboxEnabled(env), false)
  await assert.rejects(createSandboxPayment(env, 'success', async()=>{throw Error('unexpected network')}))
})
test('sandbox requires an explicit environment flag', () => {
  assert.equal(sandboxEnabled({...config, BULLION_NOWPAYMENTS_SANDBOX_ENABLED:'false'}), false)
  assert.equal(sandboxEnabled(config), true)
})
test('sandbox callback is pinned to its preview origin', () => {
  assert.equal(sandboxCallback(config), 'https://bullion-preview-test.vercel.app/api/checkout/nowpayments-sandbox/ipn')
  assert.equal(sandboxCallback({...config, VERCEL_ENV: 'production'}), undefined)
  assert.equal(sandboxCallback({...config, VERCEL_URL:'bullionmining.app'}), undefined)
})
test('sandbox creates only a synthetic test at fixed sandbox host', async () => {
  const result = await createSandboxPayment(config, 'success', async (url, init) => {
    assert.equal(url,'https://api-sandbox.nowpayments.io/v1/payment')
    assert.equal(init.method,'POST')
    assert.equal(init.redirect,'error')
    assert.equal(init.cache,'no-store')
    const payload = JSON.parse(String(init.body))
    assert.match(payload.order_id,/^sandbox-only-/)
    assert.equal(payload.price_amount,100)
    assert.equal(payload.case,'success')
    assert.equal('payout_address' in payload,false)
    assert.equal('customer_email' in payload,false)
    return Response.json({payment_id:123,order_id:payload.order_id})
  })
  assert.equal(result.mode,'sandbox-only')
  assert.equal(result.paymentId,'123')
})
test('missing sandbox key fails before network', async () => {
  await assert.rejects(createSandboxPayment({...config,NOWPAYMENTS_SANDBOX_API_KEY:''},'success',async()=>{throw Error('unexpected network')}), /Sandbox key missing/)
})
test('status must match synthetic order and payment IDs', async () => {
  const good = await getSandboxStatus(config,fixture,'123',async(url,init)=>{
    assert.equal(url,'https://api-sandbox.nowpayments.io/v1/payment/123')
    assert.equal(init.method,'GET')
    return Response.json({ payment_id:123,order_id:fixture,payment_status:'finished' })
  })
  assert.equal(good.status,'finished')
  await assert.rejects(getSandboxStatus(config,fixture,'123',async()=>Response.json({payment_id:999,order_id:fixture,payment_status:'finished'})),/identity or state mismatch/)
})
test('unknown production ID and arbitrary payment URL are rejected before HTTP', async () => {
  await assert.rejects(getSandboxStatus(config,'real-customer-order','123',async()=>{throw Error('unexpected network')}),/invalid identity/)
  await assert.rejects(getSandboxStatus(config,fixture,'https://other.test',async()=>{throw Error('unexpected network')}),/invalid identity/)
})
test('synthetic IPN signature and identifier validation', () => {
  const p = { order_id:fixture,payment_id:123,payment_status:'finished' }
  const sig = offlineSignature(p)
  assert.equal(verifySandboxNotification(config,p,sig),true)
  assert.equal(verifySandboxNotification(config,{...p,payment_status:'failed'},sig),false)
  assert.equal(verifySandboxNotification(config,p,'0'.repeat(128)),false)
  const real = {...p,order_id:'real-customer-order'}
  assert.equal(verifySandboxNotification(config,real,offlineSignature(real)),false)
  assert.equal(verifySandboxNotification({...config,VERCEL_ENV:'production'},p,sig),false)
})
