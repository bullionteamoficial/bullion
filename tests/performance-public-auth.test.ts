import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

const read = (p: string) => readFileSync(p, 'utf8')
const site = read('app/(site)/layout.tsx')
const proxy = read('lib/supabase/proxy.ts')
const nav = read('components/navbar.tsx')
const mobile = read('components/mobile-cta-bar.tsx')
const provider = read('components/public-auth-provider.tsx')
const dashboard = read('app/dashboard/page.tsx')
const loading = read('app/dashboard/loading.tsx')
const admin = read('lib/supabase/admin-overview.ts')
const checkout = read('app/api/checkout/nowpayments/route.ts')
const home = read('app/(site)/page.tsx')
const deferred = read('components/deferred-dashboard-preview.tsx')

describe('public-navigation performance boundaries', () => {
  it('does not make authenticated server calls from public layout', () => {
    assert.doesNotMatch(site, /getUser\(|createClient\(/)
    assert.match(site, /await headers\(\)/) // keep per-request nonce/CSP hydration safe
    assert.match(site, /<PublicAuthProvider>/)
  })
  it('maintains secure server checks for protected paths and payments', () => {
    assert.match(proxy, /if \(!isDashboard\) return NextResponse\.next/)
    assert.ok(proxy.indexOf('if (!isDashboard)') < proxy.indexOf('supabase.auth.getUser()'))
    assert.match(dashboard, /supabase\.auth\.getUser\(\)/)
    assert.equal(checkout.split('await db.auth.getUser()').length,3)
    assert.equal(checkout.split('!user.email_confirmed_at').length,3)
  })
  it('shares browser session with public navigation after initial session event', () => {
    assert.match(provider, /onAuthStateChange/)
    assert.match(provider, /next\?\.user\?\.email/)
    assert.match(provider, /subscription\.unsubscribe\(\)/)
    assert.match(nav, /usePublicAuth\(\)/)
    assert.match(mobile, /usePublicAuth\(\)/)
  })
  it('shows a data-free loading state, not stale credentials or licensed values', () => {
    assert.match(loading, /aria-busy="true"/)
    assert.doesNotMatch(loading, /crypto_|getMyAccess|balance|email|hit_target_usd/)
  })
  it('defers the interactive marketing demo until it is near the viewport', () => {
    assert.match(home, /<DeferredDashboardPreview \/>/)
    assert.doesNotMatch(home, /import \{ DashboardPreview \}/)
    assert.match(deferred, /IntersectionObserver/)
    assert.match(deferred, /rootMargin: '700px 0px'/)
    assert.match(deferred, /ssr: false/)
    assert.match(deferred, /hashchange/)
  })
  it('loads independent admin metrics concurrently', () => {
    assert.match(admin, /await Promise\.all\(\[/)
    assert.match(admin, /supabase\.rpc\('admin_license_overview'/)
    assert.match(admin, /supabase\.rpc\('admin_license_metrics'/)
  })
})
