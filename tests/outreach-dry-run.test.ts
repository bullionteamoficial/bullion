import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

const route = readFileSync('app/api/cron/lead-followups/route.ts', 'utf8')

describe('read-only commercial cron diagnostic', () => {
  it('authenticates before responding to dry-run requests', () => {
    assert.ok(route.indexOf("request.headers.get('authorization')") < route.indexOf("if (!isCommercialCron &&"))
    assert.ok(route.indexOf('status: 401') < route.indexOf("if (new URL(request.url).searchParams.get('dry_run')"))
    assert.match(route, /isReadOnly && hasSecret\(process\.env\.BULLION_CRYPTO_CRON_SECRET\)/)
    assert.match(route, /timingSafeEqual/)
    assert.ok(route.indexOf("if (!isCommercialCron &&") < route.indexOf('  const supabase = getOutreachAdminClient()'))
  })

  it('returns before the outbound email workflow', () => {
    const start = route.indexOf("if (new URL(request.url).searchParams.get('dry_run') === '1')")
    const next = route.indexOf('  if (!supabase || !outreachIsConfigured()', start)
    assert.ok(start > 0 && next > start)
    const branch = route.slice(start, next)
    for (const forbidden of ['sendBullionEmail(', 'sendAccountWelcomeEmails(', 'runPendingRequestFollowups(', '.insert(', '.update(', '.delete(', '.rpc(']) {
      assert.equal(branch.includes(forbidden), false, 'unexpected side effect: ' + forbidden)
    }
    assert.match(branch, /sent: 0/)
    assert.match(branch, /'Cache-Control': 'no-store'/)
  })
})
