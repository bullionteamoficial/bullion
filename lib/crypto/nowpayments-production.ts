import { createHmac, timingSafeEqual } from 'node:crypto'

// This adapter does not expose routes, charge customers, or grant entitlements.
// A durable server-side order and transactional fulfillment are required before activation.
const BASE = 'https://api.nowpayments.io/v1'
const CALLBACK = 'https://bullionmining.app/api/checkout/nowpayments/ipn'
export const CRYPTO_CURRENCIES = ['btc', 'eth', 'usdtbsc', 'usdttrc20', 'usdterc20'] as const
export type CryptoCurrency = typeof CRYPTO_CURRENCIES[number]
const STATES = ['waiting', 'confirming', 'confirmed', 'sending', 'partially_paid', 'finished', 'failed', 'expired', 'refunded'] as const
type State = typeof STATES[number]
type Env = Readonly<Record<string, string | undefined>>
type Fetcher = (url: string, init: RequestInit) => Promise<Response>
type RecordData = Record<string, unknown>
export type ReservedOrder = Readonly<{ id: string; priceCents: number; currency: CryptoCurrency }>
export type BoundPayment = Readonly<ReservedOrder & { paymentId: string; payAddress: string; payAmount: string; extraId: string | null }>

function obj(data: unknown): RecordData {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('invalid_provider_response')
  return data as RecordData
}
function validOrderId(id: unknown): id is string {
  return typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
}
function isCurrency(value: unknown): value is CryptoCurrency {
  return typeof value === 'string' && (CRYPTO_CURRENCIES as readonly string[]).includes(value)
}
function paymentId(value: unknown): string {
  if (typeof value === 'number' && !Number.isSafeInteger(value)) throw Error('invalid_provider_id')
  const id = typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  if (!/^[1-9][0-9]{0,23}$/.test(id)) throw Error('invalid_provider_id')
  return id
}
function assertQuote(order: ReservedOrder) {
  if (!validOrderId(order.id) || !Number.isSafeInteger(order.priceCents) ||
      order.priceCents <= 0 || !isCurrency(order.currency)) throw Error('invalid_order')
}

/** Compare decimal quantities exactly after normalization (no float arithmetic). */
function decimal(value: unknown): { units: bigint; scale: number; text: string } {
  if (typeof value !== 'string' && typeof value !== 'number') throw Error('invalid_amount')
  if (typeof value === 'number' && (!Number.isFinite(value) || value < 0)) throw Error('invalid_amount')
  const s = String(value)
  if (s.length > 80) throw Error('invalid_amount')
  const m = /^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(s)
  if (!m) throw Error('invalid_amount')
  const exponent = Number(m[3] ?? 0)
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 30) throw Error('invalid_amount')
  let units = BigInt(m[1] + (m[2] ?? ''))
  let scale = (m[2]?.length ?? 0) - exponent
  if (scale < 0) { units *= 10n ** BigInt(-scale); scale = 0 }
  if (scale > 30 || units.toString().length > 60) throw Error('invalid_amount')
  while (scale > 0 && units % 10n === 0n) { units /= 10n; scale-- }
  const digits = units.toString().padStart(scale + 1, '0')
  const normalized = scale ? digits.slice(0, -scale) + '.' + digits.slice(-scale) : digits
  return { units, scale, text: normalized }
}
function cmp(a: unknown, b: unknown) {
  const x = decimal(a), y = decimal(b)
  const scale = Math.max(x.scale, y.scale)
  const left = x.units * 10n ** BigInt(scale - x.scale)
  const right = y.units * 10n ** BigInt(scale - y.scale)
  return left < right ? -1 : left > right ? 1 : 0
}

function config(env: Env) {
  if (env.VERCEL_ENV !== 'production' || env.BULLION_NOWPAYMENTS_ENABLED !== 'true' ||
      !env.NOWPAYMENTS_API_KEY?.trim() || !env.NOWPAYMENTS_IPN_SECRET?.trim()) {
    throw Error('nowpayments_not_enabled')
  }
  return { apiKey: env.NOWPAYMENTS_API_KEY, secret: env.NOWPAYMENTS_IPN_SECRET }
}
export function nowpaymentsProductionReady(env: Env): boolean {
  try { config(env); return true } catch { return false }
}
async function call(env: Env, path: string, method: 'GET' | 'POST', fetcher: Fetcher, payload?: RecordData) {
  const { apiKey } = config(env)
  const response = await fetcher(BASE + path, {
    method, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000),
    headers: { 'x-api-key': apiKey, accept: 'application/json', 'content-type': 'application/json' },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
  })
  if (!response.ok) throw Error('nowpayments_provider_unavailable')
  return obj(await response.json())
}
/** Separate verification-only path: it cannot create a payment or change a quote. */
export async function verifyProductionMerchant(env:Env,fetcher:Fetcher=fetch):Promise<{currencies:CryptoCurrency[];ipnConfigured:boolean}> {
  if(env.VERCEL_ENV!=='production'||env.BULLION_NOWPAYMENTS_VERIFY_ONLY!=='true'||!env.NOWPAYMENTS_API_KEY?.trim())
    throw Error('verification_not_enabled')
  const response=await fetcher(BASE+'/merchant/coins',{
    method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000),
    headers:{'x-api-key':env.NOWPAYMENTS_API_KEY,accept:'application/json'},
  })
  if(!response.ok)throw Error('merchant_authentication_failed')
  const record=obj(await response.json())
  if(!Array.isArray(record.selectedCurrencies)||!record.selectedCurrencies.every(v=>typeof v==='string'))
    throw Error('invalid_merchant_currencies')
  const selected=new Set(record.selectedCurrencies.map(c=>String(c).toLowerCase()))
  return {currencies:CRYPTO_CURRENCIES.filter(c=>selected.has(c)),ipnConfigured:!!env.NOWPAYMENTS_IPN_SECRET?.trim()}
}
export async function listProductionCurrencies(env:Env,fetcher:Fetcher=fetch):Promise<CryptoCurrency[]> {
  const response=await call(env,'/merchant/coins','GET',fetcher)
  if(!Array.isArray(response.selectedCurrencies) || !response.selectedCurrencies.every(v=>typeof v==='string'))
    throw Error('invalid_merchant_currencies')
  const selected=new Set(response.selectedCurrencies.map(c=>String(c).toLowerCase()))
  // Provider accounts can enable fiat-related products; never expose those from this adapter.
  return CRYPTO_CURRENCIES.filter(c=>selected.has(c))
}
export async function checkProductionMinimum(env:Env,currency:CryptoCurrency,priceCents:number,fetcher:Fetcher=fetch) {
  if(!isCurrency(currency)||!Number.isSafeInteger(priceCents)||priceCents<=0)throw Error('invalid_order')
  const params=new URLSearchParams({currency_from:currency,currency_to:'usdtbsc',fiat_equivalent:'usd',is_fixed_rate:'true',is_fee_paid_by_user:'false'})
  const response=await call(env,'/min-amount?'+params.toString(),'GET',fetcher)
  if(cmp(response.min_amount,0)<=0||cmp(response.fiat_equivalent,0)<=0||cmp(response.fiat_equivalent,priceCents/100)>0)
    throw Error('provider_minimum_not_met')
}
function paymentFields(data: RecordData, order: ReservedOrder) {
  assertQuote(order)
  if (data.order_id !== order.id || data.price_currency !== 'usd' ||
      cmp(data.price_amount, order.priceCents / 100) !== 0 || data.pay_currency !== order.currency ||
      typeof data.payment_status !== 'string' || !(STATES as readonly string[]).includes(data.payment_status) ||
      typeof data.pay_address !== 'string' || !/^[a-zA-Z0-9]{12,200}$/.test(data.pay_address) ||
      cmp(data.pay_amount, 0) <= 0) throw Error('payment_mismatch')
  const extra = data.payin_extra_id
  if (extra !== undefined && extra !== null && (typeof extra !== 'string' || extra.length > 200)) throw Error('invalid_payment_extra')
  return {
    ...order, paymentId: paymentId(data.payment_id), payAddress: data.pay_address,
    payAmount: decimal(data.pay_amount).text, extraId: typeof extra === 'string' ? extra : null,
    status: data.payment_status as State,
  }
}

/** Caller MUST reserve the order in the DB first, then atomically bind the returned payment.
 * Do not retry a timeout automatically: reconcile ambiguous creates before a second attempt.
 */
export async function createProductionPayment(env: Env, order: ReservedOrder, fetcher: Fetcher = fetch): Promise<BoundPayment & { quoteExpiresAt:string }> {
  assertQuote(order)
  const response = await call(env, '/payment', 'POST', fetcher, {
    price_amount: order.priceCents / 100, price_currency: 'usd', pay_currency: order.currency,
    order_id: order.id, order_description: 'BULLION mining simulator license — no real mining or earnings',
    ipn_callback_url: CALLBACK, is_fixed_rate: true, is_fee_paid_by_user: false,
  })
  const { status, ...payment } = paymentFields(response, order)
  if (status !== 'waiting') throw Error('unexpected_initial_status')
  return {...payment,...await refreshProductionEstimate(env,payment.paymentId,fetcher)}
}

/** Server caller must only refresh an unpaid waiting order after its quote expires. */
export async function refreshProductionEstimate(env:Env,id:string,fetcher:Fetcher=fetch) {
  const validId=paymentId(id)
  const estimate=await call(env,'/payment/'+validId+'/update-merchant-estimate','POST',fetcher)
  if(paymentId(estimate.id)!==validId||cmp(estimate.pay_amount,0)<=0||typeof estimate.expiration_estimate_date!=='string')
    throw Error('invalid_provider_estimate')
  const expires=Date.parse(estimate.expiration_estimate_date)
  if(!Number.isFinite(expires)||expires<=Date.now()||expires>Date.now()+24*60*60*1000)throw Error('invalid_provider_estimate_expiration')
  return {payAmount:decimal(estimate.pay_amount).text,quoteExpiresAt:new Date(expires).toISOString()}
}
/** Only use with a payment already bound to the reserved order on the server. */
export async function readProductionPayment(env: Env, bound: BoundPayment, fetcher: Fetcher = fetch) {
  assertQuote(bound)
  const id = paymentId(bound.paymentId)
  const response = await call(env, '/payment/' + id, 'GET', fetcher)
  const observed = paymentFields(response, bound)
  if (observed.paymentId !== id || observed.payAddress !== bound.payAddress ||
      observed.extraId !== bound.extraId) throw Error('payment_identity_mismatch')
  const paid = response.actually_paid ?? 0
  const complete = observed.status === 'finished' &&
    cmp(paid, bound.payAmount) >= 0 && cmp(paid, observed.payAmount) >= 0
  return { paymentId: id, status: observed.status, fullyPaid: complete, actualPaid: decimal(paid).text }
}

/** Authenticates the flat provider notification. Re-fetch authoritative payment state before settling,
 * and perform the grant idempotently inside a DB transaction. IPN alone never authorizes a grant.
 */
function sortJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortJson)
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return Object.fromEntries(Object.keys(record).sort().map(key => [key, sortJson(record[key])]))
  }
  return value
}

export function verifyProductionIpn(env: Env, payload: unknown, signature: string | null): boolean {
  try {
    const { secret } = config(env)
    if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) return false
    const data = obj(payload)
    if (!validOrderId(data.order_id) || typeof data.payment_status !== 'string' ||
        !(STATES as readonly string[]).includes(data.payment_status)) return false
    paymentId(data.payment_id)
    const canonical = JSON.stringify(sortJson(data))
    const expected = createHmac('sha512', secret).update(canonical).digest()
    return timingSafeEqual(expected, Buffer.from(signature, 'hex'))
  } catch { return false }
}
