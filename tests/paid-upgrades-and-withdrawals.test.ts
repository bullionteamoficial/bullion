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

test('BEP20 checkout derives upgrades from authenticated access instead of browser totals', () => {
  const route = read('app/api/checkout/route.ts')
  assert.match(route, /get_my_access/)
  assert.match(route, /quoteUpgrade/)
  assert.match(route, /upgrade_not_available/)
  assert.match(route, /p_pricing_version:\s*pricingVersion/)

  const tronRoute = read('app/api/checkout/tron/route.ts')
  assert.doesNotMatch(tronRoute, /quoteUpgrade|upgrade_not_available|purpose=upgrade/)
})

test('BEP20 settlement preserves the active license and adds one paid entitlement', () => {
  const migration = read('supabase/migrations/20261116000100_paid_license_upgrades.sql')
  assert.match(migration, /upgrade must add exactly one entitlement/)
  assert.match(migration, /crypto_checkout_automatic_upgrade/)
  assert.doesNotMatch(migration, /tron_checkout_automatic_upgrade|checkout_create_tron_order/)
  assert.match(migration, /powers_expires_at=case/)
  assert.match(migration, /security definer set search_path\s*=\s*''/i)
})

test('withdrawal entry points explain simulated HITS without pretending to submit a real payout', () => {
  const dashboard = read('components/dashboard.tsx')
  const card = read('components/event-card.tsx')
  const recent = read('components/recent-hits.tsx')
  const latest = read('components/latest-hit.tsx')
  assert.match(dashboard, /No se ha enviado ninguna solicitud de retiro/)
  assert.match(dashboard, /No withdrawal request has been submitted/)
  assert.match(dashboard, /do not represent mined cryptocurrency/)
  assert.match(dashboard, /onWithdraw=\{requestWithdrawal\}/)
  assert.doesNotMatch(dashboard, /submitWithdrawal|setWithdrawSuccess|withdrawAddress|withdrawalMissing/)
  assert.doesNotMatch(card, /disabled=\{!withdrawalsEnabled\}/)
  assert.doesNotMatch(recent, /disabled=\{!withdrawalsEnabled\}/)
  assert.doesNotMatch(latest, /disabled=\{!withdrawalsEnabled\}/)
})

test('dashboard upgrades expose USDT BEP20 as the only payment method', () => {
  const modal = read('components/upgrade-request-modal.tsx')
  assert.match(modal, /USDT · BEP20/)
  assert.doesNotMatch(modal, /TRC20|tronAvailable|checkout\/tron/)
})
