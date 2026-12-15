import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'
import { verifyProductionMerchant, checkProductionMinimum } from '../lib/crypto/nowpayments-production'

// Opt-in release check. No orders, writes, or account details in logs.
// Previews and normal CI never contact the live provider.
const run = process.env.VERCEL_ENV === 'production' && process.env.BULLION_NOWPAYMENTS_PREFLIGHT === 'true'
test('NOWPayments production release readiness (read-only)', {skip: !run, timeout: 80000}, async () => {
  const readOnly = async (url:string, init:RequestInit) => {
    const u = new URL(url)
    if (init.method !== 'GET' || u.origin !== 'https://api.nowpayments.io' ||
        !['/v1/merchant/coins','/v1/min-amount'].includes(u.pathname)) throw Error('unexpected_preflight_operation')
    const r = await fetch(url,init)
    console.info('NP_HTTP', u.pathname, r.status)
    return r
  }
  const merchant = await verifyProductionMerchant({...process.env, BULLION_NOWPAYMENTS_VERIFY_ONLY:'true'},readOnly)
  assert.ok(merchant.ipnConfigured && merchant.currencies.length>0, 'merchant configuration incomplete')
  console.info('NP_VERIFIED',merchant.currencies.join(','))
  let usable = 0
  for (const currency of merchant.currencies) {
    try {
      await checkProductionMinimum({...process.env,BULLION_NOWPAYMENTS_ENABLED:'true'},currency,4900,readOnly)
      console.info('NP_MIN_OK', currency)
      usable++
    } catch { console.info('NP_MIN_UNAVAILABLE',currency) }
  }
  assert.ok(usable>0,'no supported currency for the first license')
  if(process.env.BULLION_NOWPAYMENTS_ENABLED==='true') {
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL
    const key=process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
    assert.ok(url && key,'database configuration incomplete')
    const db=createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}})
    const {error}=await db.from('nowpayments_checkout_orders').select('id,pay_amount::text,quote_expires_at').limit(0)
    assert.ok(!error,'order ledger unavailable')
    console.info('NP_LEDGER_OK')
  }
})
