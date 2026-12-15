import { requireAdmin } from '@/lib/supabase/admin'
import { verifyProductionMerchant } from '@/lib/crypto/nowpayments-production'

export const runtime='nodejs'
export const dynamic='force-dynamic'
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
export async function GET() {
  if(process.env.VERCEL_ENV!=='production'||process.env.BULLION_NOWPAYMENTS_VERIFY_ONLY!=='true')return reply({error:'not_found'},404)
  await requireAdmin()
  try {
    const result=await verifyProductionMerchant(process.env)
    return reply({merchantAuthenticated:true,enabledCurrencies:result.currencies,ipnConfigured:result.ipnConfigured,
      checkoutEnabled:process.env.BULLION_NOWPAYMENTS_ENABLED==='true'})
  }catch{return reply({error:'merchant_verification_failed'},503)}
}
