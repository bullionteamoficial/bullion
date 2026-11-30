const assert = require('node:assert/strict')
const fs = require('node:fs')
const test = require('node:test')

const read = (path) => fs.readFileSync(path, 'utf8')

test('security headers and private routes disable caching', () => {
  const config = read('next.config.mjs')
  for (const header of ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy', 'Strict-Transport-Security']) {
    assert.ok(config.includes(header), `Missing ${header}`)
  }
  for (const route of ['/dashboard/:path*', '/admin/:path*', '/auth/callback', '/update-password']) {
    assert.ok(config.includes(`source: '${route}'`), `Missing cache policy for ${route}`)
  }
  assert.ok(config.includes('private, no-store, max-age=0'))
})

test('admin mutations verify server-side admin status', () => {
  const actions = read('app/admin/actions.ts')
  const functions = [...actions.matchAll(/export async function \w+\(formData: FormData\) \{([\s\S]*?)(?=\nexport async function |$)/g)]
  assert.ok(functions.length >= 5)
  for (const match of functions) assert.ok(match[1].includes('await requireAdmin()'), `Missing admin check in ${match[0].slice(0, 90)}`)
})

test('recovery callback handles failed code exchange and rejects unsafe destinations', () => {
  const callback = read('app/auth/callback/route.ts')
  assert.ok(callback.includes('safeNextPath'))
  assert.ok(callback.includes("value.startsWith('//')"))
  assert.ok(callback.includes('if (error)'))
  assert.ok(callback.includes("next === '/update-password'"))
})

test('password updates require an authenticated user', () => {
  const update = read('app/update-password/page.tsx')
  assert.ok(update.includes('supabase.auth.getUser()'))
  assert.ok(update.includes('if (sessionError || !user)'))
  assert.ok(update.includes('supabase.auth.updateUser({ password })'))
})

test('CSP requires a fresh nonce and disallows untrusted scripts', () => {
  const proxy = read('proxy.ts')
  assert.ok(proxy.includes('crypto.randomUUID()'))
  assert.ok(proxy.includes("'strict-dynamic'"))
  assert.ok(proxy.includes("object-src 'none'"))
  assert.ok(proxy.includes("frame-ancestors 'none'"))
  assert.ok(proxy.includes("headers.set('x-nonce', nonce)"))
  assert.ok(!proxy.includes("script-src 'self' 'unsafe-inline'"))
  // A cookie refresh must not discard the per-request nonce forwarded to Next.js.
  const sessionProxy = read('lib/supabase/proxy.ts')
  assert.ok(sessionProxy.includes('NextResponse.next({ request: { headers: requestHeaders ?? request.headers } })'))
  assert.ok(!sessionProxy.includes('NextResponse.next({ request })'))
})

test('request validation happens on server before RPC', () => {
  const actions = read('app/dashboard/actions.ts')
  assert.ok(actions.includes("formData.getAll('networks').length > NETWORK_OPTIONS.length"))
  assert.ok(actions.includes("formData.getAll('powers').length > POWER_OPTIONS.length"))
  assert.ok(actions.includes("typeof rawMessage !== 'string'"))
})


test('admin MFA requires verified AAL2 for enrolled accounts, with a guarded setup route', () => {
  const guard = read('lib/supabase/admin.ts')
  const setup = read('app/security/admin-mfa/page.tsx')
  const client = read('components/admin/admin-mfa-settings.tsx')
  assert.ok(guard.includes('getAuthenticatorAssuranceLevel()'))
  assert.ok(guard.includes("assurance.nextLevel === 'aal2'"))
  assert.ok(guard.includes("assurance.currentLevel !== 'aal2'"))
  assert.ok(guard.includes("redirect('/security/admin-mfa')"))
  assert.ok(setup.includes("supabase.rpc('is_admin')"))
  assert.ok(setup.includes('notFound()'))
  for (const operation of ['mfa.listFactors()', 'mfa.enroll(', 'mfa.challenge(', 'mfa.verify(']) {
    assert.ok(client.includes(operation), `Missing MFA operation: ${operation}`)
  }
})


test('admin TOTP enrollment QR supports existing Supabase data URI and raw SVG', () => {
  const page = read('components/admin/admin-mfa-settings.tsx')
  assert.ok(page.includes('totpQrImageSource(data.totp.qr_code)'))
  assert.ok(page.includes("qr.startsWith('data:image/svg+xml;')"))
  assert.ok(page.includes('encodeURIComponent(qr)'))
  assert.ok(!page.includes("'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data.totp.qr_code)"))
  assert.ok(page.includes('Usá la clave manual de abajo'))
})


test('admin MFA re-enrollment only cleans up its own unverified factor', () => {
  const page = read('components/admin/admin-mfa-settings.tsx')
  assert.ok(page.includes("factors.data.all.find(item =>"))
  assert.ok(page.includes("item.status === 'unverified'"))
  assert.ok(page.includes("item.friendly_name === 'BULLION Admin'"))
  assert.ok(page.includes('supabase.auth.mfa.unenroll({ factorId: pending.id })'))
  assert.ok(page.includes("error?.code === 'mfa_factor_name_conflict'"))
})


test('confirmed registrations receive one service welcome, with promotional followups still opt-in', () => {
  const welcome = read('lib/account-welcome.ts')
  const cron = read('app/api/cron/lead-followups/route.ts')
  assert.ok(welcome.includes('user.email_confirmed_at'))
  assert.ok(welcome.includes("stage: 'welcome'"))
  assert.ok(welcome.includes("'bullion-account-welcome-' + user.id"))
  assert.ok(welcome.includes('previous?.length'))
  assert.ok(!welcome.includes('marketing_opt_in'))
  assert.ok(cron.includes('sendAccountWelcomeEmails(limit)'))
  assert.ok(cron.includes('limit - sent - accountWelcomes.sent'))
  assert.ok(cron.includes("user.user_metadata?.marketing_opt_in === true"))
})

test('crypto checkout is fail-closed and wallet balance reads cannot authorize deposits', () => {
  const paymentServer = read('lib/crypto/server.ts')
  const customerApi = read('app/api/checkout/route.ts')
  const balanceView = read('lib/crypto/wallet-balances.ts')
  const scanner = read('lib/crypto/scan-orders.ts')
  const cronRoute = read('app/api/cron/crypto-payments/route.ts')
  const settlement = read('supabase/migrations/20261107000100_crypto_checkout_foundation.sql')
  assert.ok(paymentServer.includes("BULLION_CRYPTO_CHECKOUT_ENABLED === 'true'"))
  assert.ok(paymentServer.includes('BSC_USDT_CONTRACT'))
  assert.ok(paymentServer.includes("eth_getLogs"))
  assert.ok(customerApi.includes('await assertPaymentRpcReady()'))
  assert.ok(balanceView.includes('BALANCE_READ_RPC_URL'))
  assert.ok(!balanceView.includes('checkoutEnabled()'))
  assert.ok(scanner.includes('expectedLogIndex'))
  assert.ok(cronRoute.includes('BULLION_CRYPTO_CRON_SECRET'))
  assert.ok(!cronRoute.includes('const secret = process.env.CRON_SECRET'))
  assert.ok(settlement.includes('revoke all on function public.checkout_settle_verified_bep20'))
  assert.ok(settlement.includes('to service_role'))
})


test('simulated dashboard never confirms a real withdrawal and new orders fail closed', () => {
  const dashboard = read('components/dashboard.tsx')
  const checkout = read('app/api/checkout/route.ts')
  const post = checkout.slice(checkout.indexOf('export async function POST'), checkout.indexOf('export async function GET'))
  const get = checkout.slice(checkout.indexOf('export async function GET'))
  assert.ok(dashboard.includes('No se ha enviado ninguna solicitud de retiro.'))
  assert.ok(dashboard.includes('No withdrawal request has been submitted.'))
  assert.ok(!dashboard.includes('setWithdrawSuccess'))
  assert.ok(!dashboard.includes('submitWithdrawal'))
  assert.ok(post.includes("BULLION_NEW_PURCHASES_ENABLED !== 'true'"))
  assert.ok(!get.includes('BULLION_NEW_PURCHASES_ENABLED'))
})
