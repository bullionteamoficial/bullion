// Manual developer-only exercise using fictitious orders and the provider sandbox.
// Not imported by the application. No live API, database, callbacks or license activation.
// Requires a separate sandbox API key already configured in your local shell.
import { randomUUID } from 'node:crypto'

const apiKey = process.env.NOWPAYMENTS_SANDBOX_API_KEY
if (!apiKey) {
  console.error('A separate sandbox API key is required. No request was made.')
  process.exit(1)
}
const scenario = process.argv[2] ?? 'success'
if (!['success', 'failed', 'partially_paid'].includes(scenario)) {
  console.error('Choose success, failed or partially_paid.')
  process.exit(1)
}
const base = 'https://api-sandbox.nowpayments.io/v1'
const fixtureId = 'sandbox-only-' + randomUUID()
async function request(path, method = 'GET', body) {
  const response = await fetch(base + path, {
    method,
    redirect: 'error',
    headers: { 'x-api-key': apiKey, accept: 'application/json', 'content-type': 'application/json' },
    signal: AbortSignal.timeout(10000),
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  if (!response.ok) throw new Error('Sandbox HTTP ' + response.status)
  return await response.json()
}
try {
  const test = await request('/payment', 'POST', {
    price_amount: 100,
    price_currency: 'usd',
    pay_currency: 'btc',
    order_id: fixtureId,
    order_description: 'Fictitious sandbox fixture — no goods, no funds',
    case: scenario,
  })
  const paymentId = String(test.payment_id ?? '')
  if (!/^\d+$/.test(paymentId) || test.order_id !== fixtureId) throw new Error('Unexpected sandbox response')
  const expected = { success: 'finished', failed: 'failed', partially_paid: 'partially_paid' }[scenario]
  for (let attempt = 0; attempt < 12; attempt++) {
    const status = await request('/payment/' + paymentId)
    if (status.order_id !== fixtureId || String(status.payment_id) !== paymentId) throw new Error('Fixture identity mismatch')
    console.log('Sandbox fixture status:', status.payment_status)
    if (status.payment_status === expected) {
      console.log('Sandbox scenario passed. No real funds or licenses involved.')
      process.exit(0)
    }
    if (['finished', 'failed', 'refunded', 'expired', 'partially_paid'].includes(status.payment_status)) {
      throw new Error('Unexpected terminal sandbox status')
    }
    await new Promise(resolve => setTimeout(resolve, 5000))
  }
  throw new Error('Sandbox scenario timed out; no result verified')
} catch (error) {
  console.error('Sandbox scenario unsuccessful:', error instanceof Error ? error.message : 'Unknown error')
  process.exitCode = 1
}
