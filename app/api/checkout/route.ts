import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getOutreachAdminClient } from '@/lib/outreach-server'
import { NETWORK_OPTIONS, POWER_OPTIONS } from '@/lib/control-center-shared'
import { commercialSnapshot } from '@/lib/commercial'
import { assertPaymentRpcReady, checkoutContract, checkoutEnabled } from '@/lib/crypto/server'
import { quoteUpgrade, type UpgradeItem } from '@/lib/crypto/upgrade'

export const dynamic = 'force-dynamic'

function disabled() {
  return NextResponse.json({ error: 'crypto_checkout_unavailable' }, { status: 503 })
}

async function identity() {
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  return user
}

function isUpgradeItem(value: unknown): value is UpgradeItem {
  if (!value || typeof value !== 'object') return false
  const item = value as { kind?: unknown; id?: unknown }
  return (item.kind === 'network' && typeof item.id === 'string') ||
    (item.kind === 'power' && typeof item.id === 'number')
}

export async function POST(request: Request) {
  // Fail closed for new purchases during the product disclosure and payment review.
  // The independent settlement cron and existing order lookup remain available.
  if (process.env.BULLION_NEW_PURCHASES_ENABLED !== 'true' || !checkoutEnabled()) return disabled()
  const user = await identity()
  if (!user || !user.email_confirmed_at) {
    return NextResponse.json({error:'authentication_required'},{status:401})
  }
  const admin = getOutreachAdminClient()
  if (!admin) return disabled()
  let input: { networks?:unknown; powers?:unknown; welcome?:unknown; upgrade?:unknown }
  try { input = await request.json() } catch {
    return NextResponse.json({error:'invalid_payload'},{status:400})
  }

  const db = await createClient()
  const { data: entitlement, error: accessError } = await db.rpc('get_my_access')
  if (accessError || !Array.isArray(entitlement)) {
    return NextResponse.json({error:'license_status_requires_review'},{status:409})
  }
  const activeAccess = entitlement.find((row: {access_state?:string}) => row.access_state === 'active') as
    | { networks?: unknown; powers?: unknown }
    | undefined

  let networks: string[]
  let powers: number[]
  let amount: number
  let renewal: number
  let pricingVersion: string
  let welcomeApplied = false

  if (input.upgrade !== undefined) {
    if (!isUpgradeItem(input.upgrade) || !activeAccess ||
        !Array.isArray(activeAccess.networks) || !Array.isArray(activeAccess.powers)) {
      return NextResponse.json({error:'upgrade_not_available'},{status:409})
    }
    const upgrade = quoteUpgrade(
      activeAccess.networks.filter((value): value is string => typeof value === 'string'),
      activeAccess.powers.filter((value): value is number => typeof value === 'number'),
      input.upgrade,
    )
    if (!upgrade.available) {
      return NextResponse.json({error:upgrade.reason === 'price_requires_assistance' ? 'upgrade_price_requires_assistance' : 'upgrade_not_available'},{status:409})
    }
    networks = upgrade.networks
    powers = upgrade.powers
    amount = upgrade.price
    renewal = upgrade.renewal
    pricingVersion = upgrade.pricingVersion
  } else {
    if (!Array.isArray(input.networks) || input.networks.length < 1 ||
        input.networks.length > 6 || !Array.isArray(input.powers) ||
        input.powers.length > 4 || (input.welcome !== undefined && typeof input.welcome !== 'boolean')) {
      return NextResponse.json({error:'invalid_selection'},{status:400})
    }
    networks = [...new Set(input.networks)] as string[]
    powers = [...new Set(input.powers)] as number[]
    if (!networks.every(n=>(NETWORK_OPTIONS as readonly string[]).includes(n)) ||
        !powers.every(p=>(POWER_OPTIONS as readonly number[]).includes(p))) {
      return NextResponse.json({error:'invalid_selection'},{status:400})
    }
    // Apply the introductory price on exactly one Network automatically. Do not trust the browser flag.
    const welcome = networks.length === 1
    welcomeApplied = welcome
    const quote = commercialSnapshot(networks as string[],powers as number[],welcome)
    if (welcome && !quote.welcome) {
      return NextResponse.json({error:'welcome_not_eligible'},{status:409})
    }
    if (quote.pricePending || quote.initialPrice === null || quote.renewalPrice === null ||
        quote.initialPrice <= 0) {
      return NextResponse.json({error:'price_requires_assistance'},{status:409})
    }
    if (activeAccess) {
      return NextResponse.json({error:'license_status_requires_review'},{status:409})
    }
    amount = quote.initialPrice
    renewal = quote.renewalPrice
    pricingVersion = quote.pricingVersion + (welcome ? '-welcome' : '')
  }
  if (welcomeApplied) {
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
    p_amount: amount,
    p_renewal: renewal,
    p_pricing_version: pricingVersion,
    p_start_block: Number(startBlock),
    p_token_contract: checkoutContract(),
  })
  if (error || !order) {
    return NextResponse.json({error:error?.code==='23505'?'checkout_already_pending':'checkout_not_ready'},{status:409})
  }
  return NextResponse.json({orderId:order.id, status:order.status}, {status:201})
}

export async function GET(request: Request) {
  if (!checkoutEnabled()) return disabled()
  const user = await identity()
  if (!user) return NextResponse.json({error:'authentication_required'},{status:401})
  const admin = getOutreachAdminClient()
  if (!admin) return disabled()
  const purpose = new URL(request.url).searchParams.get('purpose')
  let query = admin.from('crypto_checkout_orders')
    .select('id,receive_address_id,networks,powers,amount_usdt,base_price_usd,renewal_usd,pricing_version,chain_id,status,tx_hash,created_at,expires_at')
    .eq('user_id',user.id)
  if (purpose === 'upgrade') query = query.like('pricing_version','%-upgrade')
  const { data: order, error } = await query.order('created_at',{ascending:false}).limit(1).maybeSingle()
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
    method:'usdt-bep20',createdAt:order.created_at,
    purpose:String(order.pricing_version).endsWith('-upgrade')?'upgrade':'license',
  }},{headers:{'Cache-Control':'no-store'}})
}
