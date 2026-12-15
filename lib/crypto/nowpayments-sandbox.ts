import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'

// Isolated PREVIEW/LOCAL sandbox. No live endpoint, customer orders, or fulfillment.
const BASE = 'https://api-sandbox.nowpayments.io/v1'
export const SANDBOX_CASES = ['success', 'failed', 'partially_paid'] as const
export type SandboxCase = typeof SANDBOX_CASES[number]
const STATUSES = ['waiting', 'confirming', 'confirmed', 'sending', 'partially_paid', 'finished', 'failed', 'expired', 'refunded']
const ORDER_ID = /^sandbox-only-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const PAYMENT_ID = /^\d{1,24}$/
type Environment = Readonly<Record<string, string | undefined>>
type Fetcher = (url: string, init: RequestInit) => Promise<Response>
type JsonRecord = Record<string, unknown>

export function sandboxEnabled(env: Environment): boolean {
  return env.BULLION_NOWPAYMENTS_SANDBOX_ENABLED === 'true' &&
    env.VERCEL_ENV !== 'production' &&
    (env.VERCEL_ENV === 'preview' || (!env.VERCEL_ENV && env.NODE_ENV === 'development'))
}

export function isSandboxCase(value: unknown): value is SandboxCase {
  return typeof value === 'string' && (SANDBOX_CASES as readonly string[]).includes(value)
}

export function validSandboxIds(orderId: string, paymentId: string): boolean {
  return ORDER_ID.test(orderId) && PAYMENT_ID.test(paymentId)
}

/** Never provide a production-domain callback or use a request-supplied hostname. */
export function sandboxCallback(env: Environment): string | undefined {
  if (!sandboxEnabled(env) || env.VERCEL_ENV !== 'preview' ||
      !env.NOWPAYMENTS_SANDBOX_IPN_SECRET ||
      !/^[a-z0-9-]+\.vercel\.app$/i.test(env.VERCEL_URL ?? '')) return undefined
  return 'https://' + env.VERCEL_URL + '/api/checkout/nowpayments-sandbox/ipn'
}

function asRecord(value: unknown): JsonRecord {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid sandbox response')
  return value as JsonRecord
}

async function request(path: string, apiKey: string, method: 'GET' | 'POST', body: JsonRecord | undefined, fetcher: Fetcher) {
  if (!apiKey.trim()) throw Error('Sandbox key missing')
  const response = await fetcher(BASE + path, {
    method, redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(10000),
    headers: { 'x-api-key': apiKey, accept: 'application/json', 'content-type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  if (!response.ok) throw Error('Sandbox provider unavailable')
  return asRecord(await response.json())
}

export async function createSandboxPayment(env: Environment, scenario: SandboxCase, fetcher: Fetcher = fetch) {
  if (!sandboxEnabled(env) || !isSandboxCase(scenario)) throw Error('Sandbox disabled or invalid scenario')
  const orderId = 'sandbox-only-' + randomUUID()
  const callback = sandboxCallback(env)
  const record = await request('/payment', env.NOWPAYMENTS_SANDBOX_API_KEY ?? '', 'POST', {
    // Synthetic test only. Never read a customer, license, checkout, or production payout wallet.
    price_amount: 100, price_currency: 'usd', pay_currency: 'btc',
    order_id: orderId, order_description: 'Fictitious BULLION sandbox test — no real funds or licenses',
    case: scenario, ...(callback ? { ipn_callback_url: callback } : {}),
  }, fetcher)
  const paymentId = String(record.payment_id ?? '')
  if (!validSandboxIds(orderId, paymentId) || record.order_id !== orderId) throw Error('Sandbox fixture identity mismatch')
  return { orderId, paymentId, scenario, mode: 'sandbox-only' as const }
}

export async function getSandboxStatus(env: Environment, orderId: string, paymentId: string, fetcher: Fetcher = fetch) {
  if (!sandboxEnabled(env) || !validSandboxIds(orderId, paymentId)) throw Error('Sandbox disabled or invalid identity')
  const record = await request('/payment/' + paymentId, env.NOWPAYMENTS_SANDBOX_API_KEY ?? '', 'GET', undefined, fetcher)
  if (record.order_id !== orderId || String(record.payment_id) !== paymentId ||
      typeof record.payment_status !== 'string' || !STATUSES.includes(record.payment_status)) {
    throw Error('Sandbox fixture identity or state mismatch')
  }
  return { orderId, paymentId, status: record.payment_status, mode: 'sandbox-only' as const }
}

/** Only flat synthetic callbacks are supported. No mutation or fulfillment is possible. */
export function verifySandboxNotification(env: Environment, payload: unknown, signature: string | null): boolean {
  if (!sandboxEnabled(env) || !env.NOWPAYMENTS_SANDBOX_IPN_SECRET ||
      !signature || !/^[a-f0-9]{128}$/i.test(signature) ||
      !payload || typeof payload !== 'object' || Array.isArray(payload)) return false
  const p = payload as JsonRecord
  if (Object.values(p).some(v => v !== null && typeof v === 'object') ||
      typeof p.order_id !== 'string' ||
      !validSandboxIds(p.order_id, String(p.payment_id ?? '')) ||
      typeof p.payment_status !== 'string' || !STATUSES.includes(p.payment_status)) return false
  const canonical = JSON.stringify(Object.fromEntries(Object.keys(p).sort().map(k => [k, p[k]])))
  const expected = createHmac('sha512', env.NOWPAYMENTS_SANDBOX_IPN_SECRET).update(canonical).digest('hex')
  return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(signature, 'hex'))
}
