import {NextResponse} from 'next/server'
import {createClient} from '@/lib/supabase/server'
import {getOutreachAdminClient} from '@/lib/outreach-server'
import {NETWORK_OPTIONS,POWER_OPTIONS} from '@/lib/control-center-shared'
import {commercialSnapshot} from '@/lib/commercial'
import {assertTronProviderReady,tronCheckoutEnabled,isTronReceiverActivated} from '@/lib/crypto/tron-server'
import {tronHex} from '@/lib/crypto/verify-tron'
export const dynamic='force-dynamic'

const unavailable=()=>NextResponse.json({error:'tron_checkout_unavailable'},{status:503})

export async function POST(request:Request){
 if(!tronCheckoutEnabled())return unavailable()
 const db=await createClient()
 const {data:{user}}=await db.auth.getUser()
 if(!user||!user.email_confirmed_at)return NextResponse.json({error:'authentication_required'},{status:401})
 const admin=getOutreachAdminClient()
 if(!admin)return unavailable()
 let input:{networks?:unknown;powers?:unknown}
 try{input=await request.json()}catch{return NextResponse.json({error:'invalid_payload'},{status:400})}
 if(!Array.isArray(input.networks)||input.networks.length<1||input.networks.length>6||
    !Array.isArray(input.powers)||input.powers.length>4)
    return NextResponse.json({error:'invalid_selection'},{status:400})
 const networks=[...new Set(input.networks)]
 const powers=[...new Set(input.powers)]
 if(!networks.every(n=>typeof n==='string'&&(NETWORK_OPTIONS as readonly string[]).includes(n))||
    !powers.every(p=>typeof p==='number'&&(POWER_OPTIONS as readonly number[]).includes(p)))
    return NextResponse.json({error:'invalid_selection'},{status:400})
 const welcome=networks.length===1
 const quote=commercialSnapshot(networks as string[],powers as number[],welcome)
 if(quote.pricePending||quote.initialPrice===null||quote.renewalPrice===null||quote.initialPrice<=0)
    return NextResponse.json({error:'price_requires_assistance'},{status:409})
 const {data:access,error:accessError}=await db.rpc('get_my_access')
 if(accessError||!Array.isArray(access)||
    access.some((a:{access_state?:string})=>a.access_state==='active'))
    return NextResponse.json({error:'license_status_requires_review'},{status:409})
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
  p_amount:quote.initialPrice,p_renewal:quote.renewalPrice,
  p_pricing_version:quote.pricingVersion+(welcome?'-welcome':''),
 })
 if(error||!order){
  return NextResponse.json({error:error?.code==='23505'?'checkout_already_pending':'tron_checkout_not_ready'},{status:409})
 }
 return NextResponse.json({orderId:order.id,status:order.status},{status:201})
}

export async function GET(){
 const db=await createClient()
 const {data:{user}}=await db.auth.getUser()
 if(!user)return NextResponse.json({error:'authentication_required'},{status:401})
 const admin=getOutreachAdminClient()
 if(!admin)return unavailable()
 const {data:order,error}=await admin.from('crypto_tron_orders')
   .select('id,receiver_id,networks,powers,amount_usdt,base_price_usd,renewal_usd,status,tx_hash,created_at,expires_at')
   .eq('user_id',user.id).order('created_at',{ascending:false}).limit(1).maybeSingle()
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
 }},{headers:{'Cache-Control':'no-store'}})
}
