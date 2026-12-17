import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { createProductionPayment, readProductionPayment, verifyProductionIpn, listProductionCurrencies, checkProductionMinimum, refreshProductionEstimate, verifyProductionMerchant, type BoundPayment, type ReservedOrder } from '../lib/crypto/nowpayments-production'

const env = { VERCEL_ENV:'production', BULLION_NOWPAYMENTS_ENABLED:'true', NOWPAYMENTS_API_KEY:'fake-test-key', NOWPAYMENTS_IPN_SECRET:'fake-test-secret' }
const order: ReservedOrder = { id:'12345678-1234-4234-8234-123456789abc', priceCents:1500, currency:'btc' }
const payment = { payment_id:123, order_id:order.id, price_amount:15, price_currency:'usd', pay_currency:'btc', pay_amount:'0.00015', pay_address:'bc1qfakeonlytestaddress', payment_status:'waiting' }
const bound: BoundPayment = { ...order,paymentId:'123',payAmount:'0.00015',payAddress:payment.pay_address,extraId:null }
const never = async ():Promise<Response> => { throw Error('unexpected HTTP') }
test('disabled or preview configuration cannot create a live payment', async () => {
  await assert.rejects(createProductionPayment({...env,BULLION_NOWPAYMENTS_ENABLED:'false'},order,never), /not_enabled/)
  await assert.rejects(createProductionPayment({...env,VERCEL_ENV:'preview'},order,never), /not_enabled/)
  await assert.rejects(createProductionPayment({...env,NOWPAYMENTS_IPN_SECRET:''},order,never), /not_enabled/)
})
test('crypto-only direct API creation; pinned callback, trusted USD price, no payout override', async () => {
  const quoteExpiresAt=new Date(Date.now()+10*60*1000).toISOString()
  const result = await createProductionPayment(env,order,async (url,init)=>{
    if(url.endsWith('/123/update-merchant-estimate')){
      assert.equal(init.method,'POST');return Response.json({id:'123',pay_amount:'0.00015',expiration_estimate_date:quoteExpiresAt})
    }
    assert.equal(url,'https://api.nowpayments.io/v1/payment')
    assert.equal(init.method,'POST')
    assert.equal(init.redirect,'error')
    const body=JSON.parse(String(init.body))
    assert.equal(body.price_amount,15)
    assert.equal(body.pay_currency,'btc')
    assert.equal(body.order_id,order.id)
    assert.equal(body.ipn_callback_url,'https://bullionmining.app/api/checkout/nowpayments/ipn')
    assert.equal('payout_address' in body,false)
    assert.equal('customer_email' in body,false)
    assert.match(body.order_description,/BULLION software license/)
    assert.doesNotMatch(body.order_description,/simulator|no real mining/)
    return Response.json(payment)
  })
  assert.deepEqual(result,{...bound,quoteExpiresAt})
})
test('reject invalid order, fiat currency, and provider response mismatch', async () => {
  await assert.rejects(createProductionPayment(env,{...order,priceCents:0},never),/invalid_order/)
  await assert.rejects(createProductionPayment(env,{...order,currency:'usd' as ReservedOrder['currency']},never),/invalid_order/)
  for (const changed of [{order_id:'other'},{price_amount:14},{pay_currency:'eth'},{payment_status:'finished'}]) {
    await assert.rejects(createProductionPayment(env,order,async()=>Response.json({...payment,...changed})))
  }
})
test('only finished, matching, completely paid orders qualify for future transactional settlement', async () => {
  for (const status of ['waiting','confirming','confirmed','sending','partially_paid','failed','expired','refunded']) {
    const r = await readProductionPayment(env,bound,async()=>Response.json({...payment,payment_status:status,actually_paid:'0.00015'}))
    assert.equal(r.fullyPaid,false,status)
  }
  for (const paid of ['0.00014999999999',0]) {
    const r = await readProductionPayment(env,bound,async()=>Response.json({...payment,payment_status:'finished',actually_paid:paid}))
    assert.equal(r.fullyPaid,false)
  }
  const r = await readProductionPayment(env,bound,async(url,init)=>{
    assert.equal(url,'https://api.nowpayments.io/v1/payment/123')
    assert.equal(init.method,'GET')
    return Response.json({...payment,payment_status:'finished',actually_paid:1.5e-4})
  })
  assert.equal(r.fullyPaid,true)
})
test('different payment, order, quote, address or increased amount does not settle', async () => {
  for (const changed of [{payment_id:124},{order_id:'other'},{price_amount:14},{pay_address:'differentfakeaddress'},{pay_currency:'eth'}]) {
    await assert.rejects(readProductionPayment(env,bound,async()=>Response.json({...payment,payment_status:'finished',actually_paid:'0.00015',...changed})))
  }
  const r = await readProductionPayment(env,bound,async()=>Response.json({...payment,payment_status:'finished',pay_amount:'0.00016',actually_paid:'0.00015'}))
  assert.equal(r.fullyPaid,false)
})
const sortJson = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sortJson)
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return Object.fromEntries(Object.keys(record).sort().map(key => [key, sortJson(record[key])]))
  }
  return value
}
test('signed IPN recursively sorts nested provider objects; unsigned and tampered payloads are rejected', () => {
  const data = {...payment,payment_status:'finished',actually_paid:'0.00015',
    fee:{currency:'btc',depositFee:0.000001,withdrawalFee:0,serviceFee:0}}
  const signature=createHmac('sha512',env.NOWPAYMENTS_IPN_SECRET).update(JSON.stringify(sortJson(data))).digest('hex')
  assert.equal(verifyProductionIpn(env,data,signature),true)
  assert.equal(verifyProductionIpn(env,{...data,actually_paid:'1'},signature),false)
  assert.equal(verifyProductionIpn(env,{...data,fee:{...data.fee,depositFee:0.000002}},signature),false)
  assert.equal(verifyProductionIpn(env,data,null),false)
  assert.equal(verifyProductionIpn({...env,BULLION_NOWPAYMENTS_ENABLED:'false'},data,signature),false)
})

test('merchant currencies and minimum checks are read-only and reject fiat/unsupported amounts',async()=>{
  const coins=await listProductionCurrencies(env,async(url,init)=>{
    assert.equal(url,'https://api.nowpayments.io/v1/merchant/coins');assert.equal(init.method,'GET')
    return Response.json({selectedCurrencies:['BTC','ETH','usd','visa']})
  })
  assert.deepEqual(coins,['btc','eth'])
  await checkProductionMinimum(env,'btc',4900,async(url,init)=>{
    assert.equal(init.method,'GET');const query=new URL(url).searchParams
    assert.equal(query.get('currency_to'),'usdtbsc');assert.equal(query.get('fiat_equivalent'),'usd')
    return Response.json({min_amount:0.00001,fiat_equivalent:10})
  })
  await assert.rejects(checkProductionMinimum(env,'btc',4900,async()=>Response.json({min_amount:0.002,fiat_equivalent:100})),/minimum/)
})
test('never present a payment without a current provider estimate',async()=>{
  await assert.rejects(createProductionPayment(env,order,async(url)=>Response.json(url.endsWith('/payment')?payment:{id:'123',pay_amount:'0.00015',expiration_estimate_date:'2020-01-01T00:00:00Z'})),/estimate_expiration/)
})

test('estimate refresh keeps the original payment identifier and rejects a mismatching response',async()=>{
  const quoteExpiresAt=new Date(Date.now()+10*60*1000).toISOString()
  const refreshed=await refreshProductionEstimate(env,'123',async(url,init)=>{
    assert.equal(url,'https://api.nowpayments.io/v1/payment/123/update-merchant-estimate')
    assert.equal(init.method,'POST')
    return Response.json({id:'123',pay_amount:'0.00014',expiration_estimate_date:quoteExpiresAt})
  })
  assert.deepEqual(refreshed,{payAmount:'0.00014',quoteExpiresAt})
  await assert.rejects(refreshProductionEstimate(env,'123',async()=>Response.json({id:'124',pay_amount:'0.00014',expiration_estimate_date:quoteExpiresAt})),/invalid_provider_estimate/)
})

test('merchant authentication verification is GET-only and works without enabling checkout',async()=>{
  const verifyEnv={...env,BULLION_NOWPAYMENTS_ENABLED:'false',BULLION_NOWPAYMENTS_VERIFY_ONLY:'true'}
  const result=await verifyProductionMerchant(verifyEnv,async(url,init)=>{
    assert.equal(url,'https://api.nowpayments.io/v1/merchant/coins')
    assert.equal(init.method,'GET')
    assert.equal(init.redirect,'error')
    return Response.json({selectedCurrencies:['BTC','usd','USDTBSC']})
  })
  assert.deepEqual(result,{currencies:['btc','usdtbsc'],ipnConfigured:true})
  await assert.rejects(createProductionPayment(verifyEnv,order,never),/not_enabled/)
  await assert.rejects(verifyProductionMerchant({...verifyEnv,VERCEL_ENV:'preview'},never),/verification_not_enabled/)
})
