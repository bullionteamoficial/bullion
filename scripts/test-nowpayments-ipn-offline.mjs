// Offline-only test of synthetic payment notifications. No HTTP, database, real keys or entitlements.
import { createHmac, timingSafeEqual } from 'node:crypto'
import assert from 'node:assert/strict'
import { test } from 'node:test'

const TEST_SECRET = 'sandbox-offline-fixture-not-a-credential'
const testOrder = () => ({
  id: 'sandbox-only-order-001', paymentId: 'sandbox-only-payment-001',
  priceAmount: 49, priceCurrency: 'usd', payCurrency: 'usdtbsc',
  payAmount: 49.25, confirmed: false, confirmationCount: 0,
})
const callback = (extra = {}) => ({
  order_id: 'sandbox-only-order-001', payment_id: 'sandbox-only-payment-001',
  price_amount: 49, price_currency: 'usd', pay_currency: 'usdtbsc',
  pay_amount: 49.25, actually_paid: 49.25, payment_status: 'finished', ...extra,
})
const canonical = p => JSON.stringify(Object.fromEntries(Object.keys(p).sort().map(k => [k, p[k]])))
const signature = p => createHmac('sha512', TEST_SECRET).update(canonical(p)).digest('hex')
function handleFixture(order, payload, suppliedSignature) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return 'rejected'
  // Only synthetic flat fixtures are accepted by this test harness.
  if (Object.values(payload).some(value => value !== null && typeof value === 'object')) return 'rejected'
  if (typeof suppliedSignature !== 'string' || !/^[0-9a-f]{128}$/i.test(suppliedSignature)) return 'rejected'
  if (!timingSafeEqual(Buffer.from(signature(payload), 'hex'), Buffer.from(suppliedSignature, 'hex'))) return 'rejected'
  if (!order.id.startsWith('sandbox-only-') || !order.paymentId.startsWith('sandbox-only-')) return 'rejected'
  if (payload.order_id !== order.id || payload.payment_id !== order.paymentId ||
      payload.price_amount !== order.priceAmount || payload.price_currency !== order.priceCurrency ||
      payload.pay_currency !== order.payCurrency || payload.pay_amount !== order.payAmount) return 'rejected'
  if (payload.payment_status !== 'finished') return 'not-finished'
  if (typeof payload.actually_paid !== 'number' || !Number.isFinite(payload.actually_paid) ||
      payload.actually_paid < order.payAmount) return 'rejected'
  if (order.confirmed) return 'duplicate'
  order.confirmed = true
  order.confirmationCount++
  return 'simulated-confirmation'
}

test('valid terminal synthetic notification confirms only the fictitious order', () => {
  const o = testOrder(), p = callback()
  assert.equal(handleFixture(o, p, signature(p)), 'simulated-confirmation')
  assert.equal(o.confirmationCount, 1)
})
test('repeated notification does not confirm twice', () => {
  const o = testOrder(), p = callback(), sig = signature(p)
  assert.equal(handleFixture(o, p, sig), 'simulated-confirmation')
  assert.equal(handleFixture(o, p, sig), 'duplicate')
  assert.equal(o.confirmationCount, 1)
})
test('signature is independent of flat payload key order', () => {
  const p = callback(), reversed = Object.fromEntries(Object.entries(p).reverse())
  assert.equal(signature(p), signature(reversed))
})
test('invalid or missing signature is rejected', () => {
  const o = testOrder(), p = callback()
  for (const sig of [null, '', '0'.repeat(128), 'not-hex']) assert.equal(handleFixture(o, p, sig), 'rejected')
  assert.equal(o.confirmationCount, 0)
})
test('modified body invalidates a prior signature', () => {
  const o = testOrder(), p = callback(), sig = signature(p)
  assert.equal(handleFixture(o, {...p, price_amount: 1}, sig), 'rejected')
})
for (const status of ['waiting', 'confirming', 'confirmed', 'sending', 'partially_paid', 'failed', 'expired', 'refunded']) {
  test(`non-final status ${status} never confirms the synthetic order`, () => {
    const o = testOrder(), p = callback({payment_status: status})
    assert.equal(handleFixture(o, p, signature(p)), 'not-finished')
    assert.equal(o.confirmationCount, 0)
  })
}
for (const extra of [{order_id:'sandbox-only-other'}, {payment_id:'sandbox-only-other'}, {price_amount:1},
  {price_currency:'eur'}, {pay_currency:'btc'}, {pay_amount:1}, {actually_paid:1}]) {
  test(`signed inconsistent field ${Object.keys(extra)[0]} is rejected`, () => {
    const o = testOrder(), p = callback(extra)
    assert.equal(handleFixture(o, p, signature(p)), 'rejected')
    assert.equal(o.confirmationCount, 0)
  })
}
test('this harness refuses production-like order identifiers', () => {
  const o = {...testOrder(), id:'real-order'}, p = callback({order_id:'real-order'})
  assert.equal(handleFixture(o,p,signature(p)), 'rejected')
})
test('nested values are outside this flat-fixture test scope', () => {
  const o = testOrder(), p = callback({other:{x:1}})
  assert.equal(handleFixture(o,p,signature(p)), 'rejected')
})
