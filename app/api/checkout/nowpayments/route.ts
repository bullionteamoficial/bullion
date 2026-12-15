import { createClient } from '@/lib/supabase/server'
import { getOutreachAdminClient } from '@/lib/outreach-server'
import { NETWORK_OPTIONS, POWER_OPTIONS } from '@/lib/control-center-shared'
import { commercialSnapshot } from '@/lib/commercial'
import { quoteUpgrade, type UpgradeItem } from '@/lib/crypto/upgrade'
import { CRYPTO_CURRENCIES, listProductionCurrencies, checkProductionMinimum, type CryptoCurrency } from '@/lib/crypto/nowpayments-production'
import { previousPayment, welcomeEligible, DISCLOSURE_VERSION, getLatestProviderOrder, nowpaymentsAvailable, openProviderOrder, reconcileProviderOrder, safeProviderOrder } from '@/lib/crypto/nowpayments-order-server'

export const dynamic='force-dynamic'
export const runtime='nodejs'
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
function isUpgrade(value:unknown):value is UpgradeItem {
  if(!value||typeof value!=='object')return false
  const i=value as {kind?:unknown;id?:unknown}
  return (i.kind==='network'&&typeof i.id==='string')||(i.kind==='power'&&typeof i.id==='number')
}
export async function POST(request:Request) {
  if(!nowpaymentsAvailable())return reply({error:'not_found'},404)
  if(request.headers.get('origin')!=='https://bullionmining.app')return reply({error:'invalid_origin'},403)
  const db=await createClient()
  const {data:{user}}=await db.auth.getUser()
  if(!user||!user.email_confirmed_at)return reply({error:'authentication_required'},401)
  const admin=getOutreachAdminClient()
  if(!admin)return reply({error:'checkout_not_ready'},503)
  let input:{networks?:unknown;powers?:unknown;expectedPrice?:unknown;upgrade?:unknown;currency?:unknown;consent?:unknown}
  try {
    const raw=await request.text()
    if(raw.length>2048)return reply({error:'invalid_selection'},400)
    const parsed:unknown=JSON.parse(raw)
    if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return reply({error:'invalid_selection'},400)
    input=parsed
  }catch{return reply({error:'invalid_selection'},400)}
  if(input.consent!==DISCLOSURE_VERSION||typeof input.currency!=='string'||
    !(CRYPTO_CURRENCIES as readonly string[]).includes(input.currency))return reply({error:'consent_or_currency_required'},400)

  const {data:entitlement,error}=await db.rpc('get_my_access')
  if(error||!Array.isArray(entitlement))return reply({error:'license_status_requires_review'},409)
  const active=entitlement.find((r:{access_state?:string})=>r.access_state==='active') as {networks?:unknown;powers?:unknown}|undefined
  let networks:string[],powers:number[],amount:number,renewal:number,pricingVersion:string
  if(input.upgrade!==undefined) {
    if(!isUpgrade(input.upgrade)||!active||!Array.isArray(active.networks)||!Array.isArray(active.powers))return reply({error:'upgrade_not_available'},409)
    const q=quoteUpgrade(active.networks.filter((v):v is string=>typeof v==='string'),active.powers.filter((v):v is number=>typeof v==='number'),input.upgrade)
    if(!q.available)return reply({error:'upgrade_not_available'},409)
    ;({networks,powers}=q);amount=q.price;renewal=q.renewal;pricingVersion=q.pricingVersion
  } else {
    if(active||!Array.isArray(input.networks)||input.networks.length<1||input.networks.length>6||
      !Array.isArray(input.powers)||input.powers.length>4)return reply({error:'invalid_selection'},400)
    networks=[...new Set(input.networks)] as string[]
    powers=[...new Set(input.powers)] as number[]
    if(!networks.every(n=>(NETWORK_OPTIONS as readonly string[]).includes(n))||
      !powers.every(p=>(POWER_OPTIONS as readonly number[]).includes(p)))return reply({error:'invalid_selection'},400)
    let welcome=false
    if(networks.length===1){
      try { welcome=await welcomeEligible(user.id) } catch { return reply({error:'checkout_not_ready'},503) }
      if(!welcome && input.expectedPrice===undefined)return reply({error:'welcome_already_used'},409)
    }
    const q=commercialSnapshot(networks,powers,welcome)
    if(q.pricePending||q.initialPrice===null||q.renewalPrice===null||q.initialPrice<=0||q.renewalPrice<=0||
      (welcome&&!q.welcome))return reply({error:'price_requires_assistance'},409)
    amount=q.initialPrice;renewal=q.renewalPrice;pricingVersion=q.pricingVersion+(welcome?'-welcome':'')
  }
  if(input.expectedPrice!==undefined && input.expectedPrice!==amount)return reply({error:'price_changed'},409)
  const priceCents=Math.round(amount*100),renewalCents=Math.round(renewal*100)
  if(!Number.isSafeInteger(priceCents)||!Number.isSafeInteger(renewalCents)||priceCents<=0||renewalCents<=0)
    return reply({error:'price_requires_assistance'},409)
  try {
    const allowed=await listProductionCurrencies(process.env)
    if(!allowed.includes(input.currency as CryptoCurrency))return reply({error:'currency_unavailable'},409)
    await checkProductionMinimum(process.env,input.currency as CryptoCurrency,priceCents)
  }catch{return reply({error:'currency_or_minimum_unavailable'},409)}
  try {
    const order=await openProviderOrder(admin,{userId:user.id,networks,powers,priceCents,renewalCents,pricingVersion,currency:input.currency as CryptoCurrency})
    return reply({order:safeProviderOrder(order)},201)
  }catch{return reply({error:'checkout_not_ready_or_already_pending'},409)}
}
export async function GET(request:Request) {
  if(!nowpaymentsAvailable())return reply({error:'not_found'},404)
  const db=await createClient()
  const {data:{user}}=await db.auth.getUser()
  if(!user||!user.email_confirmed_at)return reply({error:'authentication_required'},401)
  const admin=getOutreachAdminClient()
  if(!admin)return reply({error:'checkout_not_ready'},503)
  try {
    const purpose=new URL(request.url).searchParams.get('purpose')==='upgrade'?'upgrade':'license'
    const [order,previous]=await Promise.all([getLatestProviderOrder(admin,user.id,purpose),previousPayment(admin,user.id)])
    if(previous)return reply({available:true,currencies:[],order:null,previous})
    let currencies:CryptoCurrency[]=[]
    try{currencies=await listProductionCurrencies(process.env)}catch{/* existing orders remain readable */}
    if(!order)return reply({available:currencies.length>0,currencies,order:null})
    // Keep the existing valid quote on transient provider errors; never show a
    // success state unless the database transaction actually activated it.
    let observed=order
    try{observed=await reconcileProviderOrder(admin,order)}catch{/* next poll retries; no activation claim */}
    return reply({available:true,currencies,order:safeProviderOrder(observed)})
  }catch{return reply({error:'checkout_not_ready'},503)}
}
