import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { quoteUpgrade } from '../lib/crypto/upgrade'

const read = (path: string) => readFileSync(path, 'utf8')

test('upgrade pricing adds exactly one server-priced entitlement', () => {
  const network = quoteUpgrade(['BTC'], [], { kind: 'network', id: 'ETH' })
  assert.equal(network.available, true)
  if (network.available) {
    assert.deepEqual(network.networks, ['BTC', 'ETH'])
    assert.deepEqual(network.powers, [])
    assert.equal(network.price, 99)
    assert.match(network.pricingVersion, /-upgrade$/)
  }

  const power = quoteUpgrade(['BTC'], [], { kind: 'power', id: 2 })
  assert.equal(power.available, true)
  if (power.available) {
    assert.deepEqual(power.networks, ['BTC'])
    assert.deepEqual(power.powers, [2])
    assert.equal(power.price, 99)
  }

  assert.deepEqual(
    quoteUpgrade(['BTC'], [], { kind: 'network', id: 'BTC' }),
    { available: false, item: { kind: 'network', id: 'BTC' }, reason: 'already_owned' },
  )
  assert.equal(quoteUpgrade(['BTC'], [], { kind: 'power', id: 4 }).available, false)
})

test('checkout routes derive upgrades from authenticated access instead of browser totals', () => {
  for (const path of ['app/api/checkout/route.ts', 'app/api/checkout/tron/route.ts']) {
    const route = read(path)
    assert.match(route, /get_my_access/)
    assert.match(route, /quoteUpgrade/)
    assert.match(route, /upgrade_not_available/)
    assert.match(route, /p_pricing_version:\s*pricingVersion/)
  }
})

test('atomic settlement preserves the active license and adds one paid entitlement', () => {
  const migration = read('supabase/migrations/20261116000100_paid_license_upgrades.sql')
  assert.match(migration, /upgrade must add exactly one entitlement/)
  assert.match(migration, /crypto_checkout_automatic_upgrade/)
  assert.match(migration, /tron_checkout_automatic_upgrade/)
  assert.match(migration, /powers_expires_at=case/)
  assert.match(migration, /security definer set search_path\s*=\s*''/i)
})

test('every withdrawal entry point stays visible but disabled before the target', () => {
  const dashboard = read('components/dashboard.tsx')
  const card = read('components/event-card.tsx')
  const recent = read('components/recent-hits.tsx')
  const latest = read('components/latest-hit.tsx')
  assert.match(dashboard, /withdrawalTargetReached/)
  assert.match(dashboard, /withdrawalsAvailable/)
  assert.match(dashboard, /Retiro permitido/)
  assert.match(card, /disabled=\{!withdrawalsEnabled\}/)
  assert.match(recent, /disabled=\{!withdrawalsEnabled\}/)
  assert.match(latest, /disabled=\{!withdrawalsEnabled\}/)
})
