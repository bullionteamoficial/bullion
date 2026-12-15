import { getOutreachAdminClient } from '@/lib/outreach-server'
import { verifyProductionIpn } from '@/lib/crypto/nowpayments-production'
import { getProviderOrder, nowpaymentsAvailable, reconcileProviderOrder } from '@/lib/crypto/nowpayments-order-server'

export const dynamic='force-dynamic'
export const runtime='nodejs'
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
export async function POST(request:Request) {
  if(!nowpaymentsAvailable())return reply({error:'not_found'},404)
  try {
    const length=Number(request.headers.get('content-length'))
    if(length>16384)return reply({error:'invalid_payload'},400)
    const raw=await request.text()
    if(raw.length>16384)return reply({error:'invalid_payload'},400)
    const payload=JSON.parse(raw)
    if(!verifyProductionIpn(process.env,payload,request.headers.get('x-nowpayments-sig')))return reply({error:'invalid_signature'},401)
    const admin=getOutreachAdminClient()
    if(!admin)return reply({error:'not_ready'},503)
    const order=await getProviderOrder(admin,payload.order_id)
    if(!order||order.provider_payment_id!==String(payload.payment_id))return reply({error:'order_not_bound'},409)
    // Signed notifications prompt an independent authenticated read; a callback
    // alone never activates a license, even with a correct HMAC.
    await reconcileProviderOrder(admin,order,true)
    return reply({accepted:true})
  }catch{return reply({error:'reconciliation_required'},503)}
}
