import {NextResponse} from 'next/server'
import {createClient} from '@/lib/supabase/server'
import {getOutreachAdminClient} from '@/lib/outreach-server'
import {NETWORK_OPTIONS,POWER_OPTIONS} from '@/lib/control-center-shared'
import {commercialSnapshot} from '@/lib/commercial'
import {quoteUpgrade,type UpgradeItem} from '@/lib/crypto/upgrade'
import {assertTronProviderReady,tronCheckoutEnabled,isTronReceiverActivated} from '@/lib/crypto/tron-server'
import {tronHex} from '@/lib/crypto/verify-tron'
export const dynamic='force-dynamic'

const unavailable=()=>NextResponse.json({error:'tron_checkout_unavailable'},{status:503})

function isUpgradeItem(value:unknown):value is UpgradeItem{
 if(!value||typeof value!=='object')return false
 const item=value as {kind?:unknown;id?:unknown}
 return (item.kind==='network'&&typeof item.id==='string')||
  (item.kind==='power'&&typeof item.id==='number')
}

export async function POST(request:Request){
 if(!tronCheckoutEnabled())return unavailable()
 const db=await createClient()
 const {data:{user}}=await db.auth.getUser()
 if(!user||!user.email_confirmed_at)return NextResponse.json({error:'authentication_required'},{status:401})
 const admin=getOutreachAdminClient()
 if(!admin)return unavailable()
 let input:{networks?:unknown;powers?:unknown;upgrade?:unknown}
 try{input=await request.json()}catch{return NextResponse.json({error:'invalid_payload'},{status:400})}
 const {data:access,error:accessError}=await db.rpc('get_my_access')
 if(accessError||!Array.isArray(access))
    return NextResponse.json({error:'license_status_requires_review'},{status:409})
 const activeAccess=access.find((row:{access_state?:string})=>row.access_state==='active') as
  {networks?:unknown;powers?:unknown}|undefined
 let networks:string[]
 let powers:number[]
 let amount:number
 let renewal:number
 let pricingVersion:string
 if(input.upgrade!==undefined){
  if(!isUpgradeItem(input.upgrade)||!activeAccess||
     !Array.isArray(activeAccess.networks)||!Array.isArray(activeAccess.powers))
     return NextResponse.json({error:'upgrade_not_available'},{status:409})
  const upgrade=quoteUpgrade(
   activeAccess.networks.filter((value):value is string=>typeof value==='string'),
   activeAccess.powers.filter((value):value is number=>typeof value==='number'),
   input.upgrade,
  )
  if(!upgrade.available)
   return NextResponse.json({error:upgrade.reason==='price_requires_assistance'?'upgrade_price_requires_assistance':'upgrade_not_available'},{status:409})
  networks=upgrade.networks;powers=upgrade.powers;amount=upgrade.price
  renewal=upgrade.renewal;pricingVersion=upgrade.pricingVersion
 }else{
  if(!Array.isArray(input.networks)||input.networks.length<1||input.networks.length>6||
     !Array.isArray(input.powers)||input.powers.length>4)
     return NextResponse.json({error:'invalid_selection'},{status:400})
  networks=[...new Set(input.networks)] as string[]
  powers=[...new Set(input.powers)] as number[]
  if(!networks.every(n=>(NETWORK_OPTIONS as readonly string[]).includes(n))||
     !powers.every(p=>(POWER_OPTIONS as readonly number[]).includes(p)))
     return NextResponse.json({error:'invalid_selection'},{status:400})
  const welcome=networks.length===1
  const quote=commercialSnapshot(networks as string[],powers as number[],welcome)
  if(quote.pricePending||quote.initialPrice===null||quote.renewalPrice===null||quote.initialPrice<=0)
     return NextResponse.json({error:'price_requires_assistance'},{status:409})
  if(activeAccess)return NextResponse.json({error:'license_status_requires_review'},{status:409})
  amount=quote.initialPrice;renewal=quote.renewalPrice
  pricingVersion=quote.pricingVersion+(welcome?'-welcome':'')
 }
 // Selection is always server-priced; the user can never submit a discounted amount.
 const {data:wallets,error:walletError}=await admin.from('crypto_payment_receivers_v2')
  .select('address').eq('payment_method_id','usdt-trc20').eq('is_enabled',true)
 const {data:enabledMethod,error:methodError}=await admin.from('crypto_payment_methods_v2')
  .select('id').eq('id','usdt-trc20').eq('is_enabled',true).maybeSingle()
 if(walletError||methodError||!enabledMethod||!wallets?.length||
    wallets.some(w=>!tronHex(w.address)))return unavailable()
 // A receiving address can be valid syntactically yet not activated on TRON.
 // Fail closed before allocating an order; never display an unready wallet.
 try{
  await Promise.all(wallets.map(async w=>{
    await assertTronProviderReady(w.address)
    if(!(await isTronReceiverActivated(w.address)))throw Error('TRON receiver inactive')
  }))
 }catch{return unavailable()}
 // Recycle expired orders without waiting for the next cron cycle.
 // A 72-hour protection window on receivers still applies.
 const {error:expirationError}=await admin.rpc('checkout_expire_tron_orders')
 if(expirationError)return unavailable()
 const {data:order,error}=await admin.rpc('checkout_create_tron_order',{
  p_user_id:user.id,p_networks:networks,p_powers:powers,
  p_amount:amount,p_renewal:renewal,
  p_pricing_version:pricingVersion,
 })
 if(error||!order){
  return NextResponse.json({error:error?.code==='23505'?'checkout_already_pending':'tron_checkout_not_ready'},{status:409})
 }
 return NextResponse.json({orderId:order.id,status:order.status},{status:201})
}

export async function GET(request:Request){
 const db=await createClient()
 const {data:{user}}=await db.auth.getUser()
 if(!user)return NextResponse.json({error:'authentication_required'},{status:401})
 const admin=getOutreachAdminClient()
 if(!admin)return unavailable()
 const purpose=new URL(request.url).searchParams.get('purpose')
 let query=admin.from('crypto_tron_orders')
   .select('id,receiver_id,networks,powers,amount_usdt,base_price_usd,renewal_usd,pricing_version,status,tx_hash,created_at,expires_at')
   .eq('user_id',user.id)
 if(purpose==='upgrade')query=query.like('pricing_version','%-upgrade')
 const {data:order,error}=await query.order('created_at',{ascending:false}).limit(1).maybeSingle()
 if(error)return unavailable()
 if(!order)return NextResponse.json({order:null})
 const expired=Date.parse(order.expires_at)<Date.now()
 let address:string|null=null
 if(!expired&&order.status==='awaiting_payment'){
  const {data:receiver}=await admin.from('crypto_payment_receivers_v2')
   .select('address').eq('id',order.receiver_id).eq('payment_method_id','usdt-trc20').maybeSingle()
  address=receiver?.address??null
 }
 return NextResponse.json({order:{
  id:order.id,networks:order.networks,powers:order.powers,amount:order.amount_usdt,
  basePrice:order.base_price_usd,renewal:order.renewal_usd,
  status:expired&&order.status==='awaiting_payment'?'expired':order.status,
  txHash:order.tx_hash,expiresAt:order.expires_at,address,
  method:'usdt-trc20',createdAt:order.created_at,
  purpose:String(order.pricing_version).endsWith('-upgrade')?'upgrade':'license',
 }},{headers:{'Cache-Control':'no-store'}})
}
