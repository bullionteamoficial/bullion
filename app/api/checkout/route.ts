import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getOutreachAdminClient } from '@/lib/outreach-server'
import { NETWORK_OPTIONS, POWER_OPTIONS } from '@/lib/control-center-shared'
import { commercialSnapshot } from '@/lib/commercial'
import { assertPaymentRpcReady, checkoutContract, checkoutEnabled } from '@/lib/crypto/server'

export const dynamic = 'force-dynamic'

function disabled() {
  return NextResponse.json({ error: 'crypto_checkout_unavailable' }, { status: 503 })
}

async function identity() {
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  return user
}

export async function POST(request: Request) {
  if (!checkoutEnabled()) return disabled()
  const user = await identity()
  if (!user || !user.email_confirmed_at) {
    return NextResponse.json({error:'authentication_required'},{status:401})
  }
  const admin = getOutreachAdminClient()
  if (!admin) return disabled()
  let input: { networks?:unknown; powers?:unknown; welcome?:unknown }
  try { input = await request.json() } catch {
    return NextResponse.json({error:'invalid_payload'},{status:400})
  }
  if (!Array.isArray(input.networks) || input.networks.length < 1 ||
      input.networks.length > 6 || !Array.isArray(input.powers) ||
      input.powers.length > 4 || (input.welcome !== undefined && typeof input.welcome !== 'boolean')) {
    return NextResponse.json({error:'invalid_selection_or_welcome_requires_review'},{status:400})
  }
  const networks = [...new Set(input.networks)]
  const powers = [...new Set(input.powers)]
  if (!networks.every(n=>typeof n==='string' && (NETWORK_OPTIONS as readonly string[]).includes(n)) ||
      !powers.every(p=>typeof p==='number' && (POWER_OPTIONS as readonly number[]).includes(p))) {
    return NextResponse.json({error:'invalid_selection'},{status:400})
  }
  const welcome = input.welcome === true
  // Welcome is a once-only introductory discount for exactly one Network.
  if (welcome && networks.length !== 1) {
    return NextResponse.json({error:'welcome_single_network_only'},{status:400})
  }
  const quote = commercialSnapshot(networks as string[],powers as number[],welcome)
  if (welcome && !quote.welcome) {
    return NextResponse.json({error:'welcome_not_eligible'},{status:409})
  }
  if (quote.pricePending || quote.initialPrice === null || quote.renewalPrice === null ||
      quote.initialPrice <= 0) {
    return NextResponse.json({error:'price_requires_assistance'},{status:409})
  }
  // Do not allow a second first-month purchase while access is already active.
  const { data: entitlement, error: accessError } = await (await createClient()).rpc('get_my_access')
  if (accessError || !Array.isArray(entitlement) ||
      entitlement.some((row: {access_state?:string})=>row.access_state==='active')) {
    return NextResponse.json({error:'license_status_requires_review'},{status:409})
  }
  if (welcome) {
    const {data: priorWelcome, error: welcomeError} = await admin.from('crypto_checkout_orders')
      .select('id').eq('user_id',user.id).eq('status','activated')
      .like('pricing_version','%-welcome').limit(1)
    if (welcomeError || (priorWelcome && priorWelcome.length > 0)) {
      return NextResponse.json({error:'welcome_already_used'},{status:409})
    }
  }
  let startBlock:bigint
  try { startBlock = await assertPaymentRpcReady() } catch { return disabled() }
  const { data: order, error } = await admin.rpc('checkout_create_bep20_order', {
    p_user_id: user.id,
    p_networks: networks,
    p_powers: powers,
    p_amount: quote.initialPrice,
    p_renewal: quote.renewalPrice,
    p_pricing_version: quote.pricingVersion + (welcome ? '-welcome' : ''),
    p_start_block: Number(startBlock),
    p_token_contract: checkoutContract(),
  })
  if (error || !order) {
    return NextResponse.json({error:error?.code==='23505'?'checkout_already_pending':'checkout_not_ready'},{status:409})
  }
  return NextResponse.json({orderId:order.id, status:order.status}, {status:201})
}

export async function GET() {
  if (!checkoutEnabled()) return disabled()
  const user = await identity()
  if (!user) return NextResponse.json({error:'authentication_required'},{status:401})
  const admin = getOutreachAdminClient()
  if (!admin) return disabled()
  const { data: order, error } = await admin.from('crypto_checkout_orders')
    .select('id,receive_address_id,networks,powers,amount_usdt,base_price_usd,renewal_usd,chain_id,status,tx_hash,created_at,expires_at')
    .eq('user_id',user.id).order('created_at',{ascending:false}).limit(1).maybeSingle()
  if (error) return disabled()
  if (!order) return NextResponse.json({order:null})
  const expired = Date.parse(order.expires_at) < Date.now()
  let address:string|null = null
  if (!expired && order.status==='awaiting_payment' && order.receive_address_id) {
    const {data} = await admin.from('crypto_receive_addresses').select('address')
      .eq('id',order.receive_address_id).eq('is_enabled',true).maybeSingle()
    address = data?.address ?? null
  }
  return NextResponse.json({order:{
    id:order.id,networks:order.networks,powers:order.powers,amount:order.amount_usdt,
    basePrice:order.base_price_usd,
    renewal:order.renewal_usd,chainId:order.chain_id,
    status:expired && order.status==='awaiting_payment'?'expired':order.status,
    txHash:order.tx_hash,expiresAt:order.expires_at,address,
  }},{headers:{'Cache-Control':'no-store'}})
}
