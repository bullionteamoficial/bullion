import 'server-only'
import { getOutreachAdminClient } from '@/lib/outreach-server'
import { createProductionPayment, readProductionPayment, refreshProductionEstimate, nowpaymentsProductionReady, type BoundPayment, type CryptoCurrency } from '@/lib/crypto/nowpayments-production'

export const DISCLOSURE_VERSION = 'simulator-no-earnings-v1'
type Admin = NonNullable<ReturnType<typeof getOutreachAdminClient>>
type OrderState = 'creating'|'pending'|'review'|'expired'|'activated'|'refunded'
export type ProviderOrder = {
  id:string; user_id:string; networks:string[]; powers:number[]; price_cents:number; renewal_cents:number;
  pricing_version:string; pay_currency:CryptoCurrency; state:OrderState;
  provider_payment_id:string|null; provider_status:string|null; pay_address:string|null;
  pay_extra_id:string|null; pay_amount:string|null; created_at:string; last_checked_at:string|null; quote_expires_at:string|null;
}
// Cast NUMERIC to text at the database boundary so a browser never receives an
// approximated cryptocurrency amount from the JavaScript JSON decoder.
const FIELDS = 'id,user_id,networks,powers,price_cents,renewal_cents,pricing_version,pay_currency,state,provider_payment_id,provider_status,pay_address,pay_extra_id,pay_amount::text,created_at,last_checked_at,quote_expires_at'
export function nowpaymentsAvailable() { return nowpaymentsProductionReady(process.env) }
function row(data:unknown): ProviderOrder|null { return data ? data as ProviderOrder : null }
function bound(order:ProviderOrder): BoundPayment {
  if (!order.provider_payment_id||!order.pay_address||typeof order.pay_amount!=='string') throw Error('provider_order_not_bound')
  return {id:order.id,priceCents:order.price_cents,currency:order.pay_currency,
    paymentId:order.provider_payment_id,payAddress:order.pay_address,payAmount:order.pay_amount,extraId:order.pay_extra_id}
}
export function safeProviderOrder(order:ProviderOrder|null) {
  if (!order) return null
  const showAddress=order.state==='pending' && order.provider_status==='waiting' &&
    // Provider docs state that an unfunded payment expires after 24 hours. Stop
    // displaying stale payment instructions even if provider or IPN is down.
    !!order.quote_expires_at && Date.parse(order.quote_expires_at)>Date.now() && Date.now()-Date.parse(order.created_at)<24*60*60*1000
  return {id:order.id,networks:order.networks,powers:order.powers,price:order.price_cents/100,
    renewal:order.renewal_cents/100,currency:order.pay_currency,status:order.state,
    providerStatus:order.provider_status,createdAt:order.created_at,
    purpose:order.pricing_version.endsWith('-upgrade')?'upgrade':'license',quoteExpiresAt:order.quote_expires_at,
    address:showAddress?order.pay_address:null,amount:showAddress?order.pay_amount:null,
    extraId:showAddress?order.pay_extra_id:null}
}
export async function getProviderOrder(admin:Admin, id:string) {
  const {data,error}=await admin.from('nowpayments_checkout_orders').select(FIELDS).eq('id',id).maybeSingle()
  if(error) throw Error('provider_order_read_failed')
  return row(data)
}
export async function getLatestProviderOrder(admin:Admin,userId:string,purpose:'license'|'upgrade') {
  let query=admin.from('nowpayments_checkout_orders').select(FIELDS).eq('user_id',userId)
  query=purpose==='upgrade'?query.like('pricing_version','%-upgrade'):query.not('pricing_version','like','%-upgrade')
  const {data,error}=await query.order('created_at',{ascending:false}).limit(1).maybeSingle()
  if(error) throw Error('provider_order_read_failed')
  return row(data)
}
export async function openProviderOrder(admin:Admin,quote:{
  userId:string; networks:string[]; powers:number[]; priceCents:number; renewalCents:number; pricingVersion:string; currency:CryptoCurrency
}) {
  const {data,error}=await admin.rpc('checkout_reserve_nowpayments',{
    p_user_id:quote.userId,p_networks:quote.networks,p_powers:quote.powers,p_price_cents:quote.priceCents,
    p_renewal_cents:quote.renewalCents,p_pricing_version:quote.pricingVersion,p_pay_currency:quote.currency,p_consent_version:DISCLOSURE_VERSION,
  })
  if(error || !data || typeof data.order?.id!=='string') throw Error('provider_reservation_failed')
  const orderId=data.order.id as string
  if(data.created===true) {
    // No automatic retry or replacement after a provider timeout; the durable
    // reservation remains creating until reconciled.
    const payment=await createProductionPayment(process.env,{id:orderId,priceCents:quote.priceCents,currency:quote.currency})
    const result=await admin.rpc('checkout_bind_nowpayments_quote',{
      p_order_id:orderId,p_payment_id:payment.paymentId,p_pay_address:payment.payAddress,
      p_pay_amount:payment.payAmount,p_extra_id:payment.extraId,p_quote_expires_at:payment.quoteExpiresAt,
    })
    if(result.error) throw Error('provider_binding_failed')
  }
  return getProviderOrder(admin,orderId)
}
export async function reconcileProviderOrder(admin:Admin,order:ProviderOrder,fromIpn=false) {
  if (!order.provider_payment_id||(!fromIpn&&order.state!=='pending')||
      (fromIpn&&!['pending','activated','expired','review'].includes(order.state))) return order
  // Polling is rate limited atomically per order; authenticated callbacks can
  // trigger immediate reconciliation. Neither path trusts client payment data.
  if (!fromIpn) {
    const cutoff=new Date(Date.now()-30_000).toISOString()
    const {data,error}=await admin.from('nowpayments_checkout_orders')
      .update({last_checked_at:new Date().toISOString()}).eq('id',order.id).eq('state','pending')
      .or('last_checked_at.is.null,last_checked_at.lt.'+cutoff).select('id').maybeSingle()
    if(error) throw Error('provider_poll_failed')
    if(!data) return order
  }
  const observed=await readProductionPayment(process.env,bound(order))
  if(observed.fullyPaid && order.state==='pending') {
    const settled=await admin.rpc('checkout_settle_nowpayments',{
      p_order_id:order.id,p_payment_id:observed.paymentId,p_provider_state:observed.status,
      p_actual_paid:observed.actualPaid,p_pay_currency:order.pay_currency,p_price_cents:order.price_cents,
      p_pay_address:order.pay_address,
    })
    if(settled.error) throw Error('provider_settlement_requires_review')
  } else {
    const result=await admin.rpc('checkout_note_nowpayments',{
      p_order_id:order.id,p_payment_id:observed.paymentId,p_provider_state:observed.status,p_actual_paid:observed.actualPaid,
    })
    if(result.error) throw Error('provider_observation_failed')
    if(!fromIpn && order.state==='pending' && observed.status==='waiting' && observed.actualPaid==='0' &&
      (!order.quote_expires_at || Date.parse(order.quote_expires_at)<=Date.now()) &&
      Date.now()-Date.parse(order.created_at)<24*60*60*1000) {
      const updated=await refreshProductionEstimate(process.env,observed.paymentId)
      const saved=await admin.rpc('checkout_refresh_nowpayments_quote',{
        p_order_id:order.id,p_payment_id:observed.paymentId,p_old_expires_at:order.quote_expires_at,
        p_pay_amount:updated.payAmount,p_quote_expires_at:updated.quoteExpiresAt,
      })
      if(saved.error)throw Error('provider_estimate_refresh_failed')
    }
  }
  return (await getProviderOrder(admin,order.id))??order
}

// The dashboard and POST use the same eligibility rule. Never silently charge
// a higher price if a discount was consumed in another tab or payment system.
export async function welcomeEligible(userId:string):Promise<boolean> {
  const admin = getOutreachAdminClient()
  if (!admin) throw Error('checkout_not_ready')
  const results = await Promise.all([
    admin.from('crypto_checkout_orders').select('id').eq('user_id',userId).eq('status','activated').like('pricing_version','%-welcome').limit(1),
    admin.from('crypto_tron_orders').select('id').eq('user_id',userId).eq('status','activated').like('pricing_version','%-welcome').limit(1),
    admin.from('nowpayments_checkout_orders').select('id').eq('user_id',userId).eq('state','activated').like('pricing_version','%-welcome').limit(1),
  ])
  if (results.some(r => r.error || !r.data)) throw Error('checkout_not_ready')
  return results.every(r => r.data?.length === 0)
}

// Match the reservation RPC's overlap rules. Only a waiting time or review
// state leaves the server, never a legacy payment address or reference amount.
export async function previousPayment(admin:Admin, userId:string) {
  const now = new Date().toISOString()
  const [bsc,tron] = await Promise.all([
    admin.from('crypto_checkout_orders').select('status,expires_at').eq('user_id',userId)
      .or('status.in.(detected,confirmed,activating,review),and(status.eq.awaiting_payment,expires_at.gt.'+now+')'),
    admin.from('crypto_tron_orders').select('status,expires_at').eq('user_id',userId)
      .or('status.eq.review,and(status.eq.awaiting_payment,expires_at.gt.'+now+')'),
  ])
  if (bsc.error || tron.error) throw Error('previous_payment_unavailable')
  const pending = [...(bsc.data ?? []), ...(tron.data ?? [])]
  if (!pending.length) return null
  if (pending.some(o => o.status !== 'awaiting_payment')) return { until: null }
  return { until: pending.map(o => String(o.expires_at)).sort().pop() ?? null }
}
