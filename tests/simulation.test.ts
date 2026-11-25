import assert from 'node:assert/strict'
import test, { type TestContext } from 'node:test'

import {
  BASIC_X1_PROFILE,
  CATEGORY_IDS,
  argentinaDayKey,
  basicProfileDailyCapCents,
  buildBasicProfileEvent,
  legacyBasicProfileSpentCents,
  nextBasicProfileIntervalMs,
  type EventSeed,
} from '../lib/simulation'
import { createBasicProfileTotals, nextBasicProfileHit, rollBasicProfileDay } from '../lib/basic-profile-ledger'
import { createDefaultDemoState, readLegacyX1Budget, saveDemoState } from '../lib/storage'
import type { SimEvent } from '../lib/types'

function installSimulatedWindow(t: TestContext, local = new Map<string, string>()) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => local.get(key) ?? null,
        setItem: (key: string, value: string) => local.set(key, value),
      },
    },
  })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'window', previous)
    else Reflect.deleteProperty(globalThis, 'window')
  })
  return local
}

const seed: EventSeed = {
  categoryRoll: 0.1,
  amountRoll: 0.65,
  statusRoll: 0.4,
  failRoll: 0.8,
  importantRoll: 0.9,
  rateRoll: 0.5,
  hex: 'A1B2C3D4E5',
}

function verifiedEvent(timestamp: number, value: number): SimEvent {
  return {
    id: `EVT-${Math.round(timestamp).toString(16).toUpperCase().padStart(10, '0').slice(-10)}`,
    timestamp,
    category: 'BTC',
    amount: value / 31_250,
    value,
    status: 'VERIFIED',
    reviewed: false,
    important: false,
    willFail: false,
  }
}

test('los intervalos x1 son variables y respetan la configuración', () => {
  const minimum = nextBasicProfileIntervalMs(0)
  const middle = nextBasicProfileIntervalMs(0.5)
  const maximum = nextBasicProfileIntervalMs(1)

  assert.equal(minimum, BASIC_X1_PROFILE.intervalMs.min)
  assert.equal(maximum, BASIC_X1_PROFILE.intervalMs.max)
  assert.ok(middle > minimum && middle < maximum)
})

test('los HITS x1 son pequeños y nunca superan el remanente diario', () => {
  const full = buildBasicProfileEvent(seed, ['BTC'], Date.now(), 0)
  const capped = buildBasicProfileEvent(seed, ['BTC'], Date.now(), 99)

  assert.ok(full)
  assert.ok(full.value >= BASIC_X1_PROFILE.hitValueUsd.min)
  assert.ok(full.value <= BASIC_X1_PROFILE.hitValueUsd.max)
  assert.equal(capped?.value, 0.01)
  assert.equal(buildBasicProfileEvent(seed, ['BTC'], Date.now(), 100), null)
  assert.equal(buildBasicProfileEvent(seed, [], Date.now(), 0), null)
})

test('el día operativo cambia a medianoche de Argentina', () => {
  const beforeMidnight = Date.parse('2026-11-16T02:59:59.000Z')
  const afterMidnight = Date.parse('2026-11-16T03:00:00.000Z')

  assert.equal(argentinaDayKey(beforeMidnight), '2026-11-15')
  assert.equal(argentinaDayKey(afterMidnight), '2026-11-16')
})

test('el acumulado diario solo suma HITS verificados del día argentino actual', () => {
  const current = Date.parse('2026-11-16T12:00:00.000Z')
  const previous = Date.parse('2026-11-16T02:30:00.000Z')
  const rejected = { ...verifiedEvent(current + 1, 0.5), id: 'EVT-0000000001', status: 'REJECTED' as const }

  assert.equal(legacyBasicProfileSpentCents([
    verifiedEvent(current, 0.31),
    { ...verifiedEvent(current + 2, 0.27), category: 'SOL' },
    verifiedEvent(previous, 2.4),
    rejected,
  ], argentinaDayKey(current)), 58)
})

for (const [power, caps] of [[1, [100, 200, 300, 400, 400, 400]], [2, [200, 400, 600, 750, 800, 800]]] as const) {
  for (const [index, expectedCents] of caps.entries()) {
    const count = index + 1
    test(`Power x${power}: todas las combinaciones de ${count} Networks comparten ${expectedCents} centavos`, () => {
      const now = Date.parse('2026-11-16T12:00:00Z')
      for (let mask = 1; mask < 2 ** CATEGORY_IDS.length; mask += 1) {
        const active = CATEGORY_IDS.filter((_, bit) => mask & (1 << bit))
        if (active.length !== count) continue
        assert.equal(basicProfileDailyCapCents(active, power), expectedCents)
        const seen = new Set<string>()
        let spent = 0
        for (let hit = 0; hit < 50; hit += 1) {
          const position = hit % count
          const event = buildBasicProfileEvent({ ...seed, amountRoll: 1, categoryRoll: (position + 0.5) / count }, active, now, spent, power)
          if (!event) break
          assert.equal(event.category, active[position])
          seen.add(event.category)
          spent += Math.round(event.value * 100)
          assert.ok(spent <= expectedCents)
        }
        assert.equal(spent, expectedCents)
        assert.deepEqual([...seen], active)
        assert.equal(buildBasicProfileEvent(seed, active, now, spent, power), null)
      }
    })
  }
}

test('x2 ignora redes duplicadas y recorta el último HIT al centavo restante', () => {
  assert.equal(basicProfileDailyCapCents(['BTC', 'BTC'], 2), 200)
  assert.equal(buildBasicProfileEvent(seed, ['BTC'], Date.now(), 199, 2)?.value, 0.01)
  assert.equal(buildBasicProfileEvent(seed, [], Date.now(), 0, 2), null)
})

test('los cupos de x1 y x2 son independientes, y bajar redes no quita ni devuelve lo ya usado', () => {
  const now = Date.parse('2026-11-16T02:59:59Z')
  const start = createBasicProfileTotals(argentinaDayKey(now), 98)
  const maxHit = { ...seed, amountRoll: 1 }
  const x1 = nextBasicProfileHit(start, 1, ['SOL'], maxHit, now)
  assert.ok(x1)
  assert.equal(x1.event.value, 0.02)
  assert.equal(nextBasicProfileHit(x1.totals, 1, ['ETH'], maxHit, now), null)
  const x2 = nextBasicProfileHit(x1.totals, 2, ['XMR'], maxHit, now)
  assert.ok(x2)
  assert.equal(x2.event.value, 0.44)
  assert.deepEqual(x2.totals.spentCents, { 1: 100, 2: 44 })
  const expanded = nextBasicProfileHit(x2.totals, 1, ['ETH', 'XMR'], maxHit, now)
  assert.ok(expanded)
  assert.deepEqual(expanded.totals.spentCents, { 1: 122, 2: 44 })
  assert.equal(nextBasicProfileHit(expanded.totals, 1, ['ETH'], maxHit, now), null)
})

test('x1 y x2 recuperan su cupo a medianoche sin perder el acumulado previo', () => {
  const before = Date.parse('2026-11-16T02:59:59.999Z')
  const after = Date.parse('2026-11-16T03:00:00.000Z')
  const maxHit = { ...seed, amountRoll: 1 }
  const networksByPower = { 1: ['BTC'], 2: ['XMR'] } as const
  let totals = createBasicProfileTotals(argentinaDayKey(before))
  for (const power of [1, 2] as const) {
    const networks = networksByPower[power]
    for (let hit = 0; hit < 10; hit += 1) {
      const result = nextBasicProfileHit(totals, power, networks, maxHit, before)
      if (!result) break
      totals = result.totals
    }
    assert.equal(nextBasicProfileHit(totals, power, networks, maxHit, before), null)
  }
  const midnight = rollBasicProfileDay(structuredClone(totals), argentinaDayKey(after))
  assert.deepEqual(midnight, { ...totals, day: argentinaDayKey(after), spentCents: { 1: 0, 2: 0 } })
  assert.equal(midnight.lifetimeCents, 300)
  assert.deepEqual(totals.spentCents, { 1: 100, 2: 200 })
  for (const power of [1, 2] as const) {
    const networks = networksByPower[power]
    assert.equal(nextBasicProfileHit(midnight, power, networks, maxHit, before), null)
    const result = nextBasicProfileHit(midnight, power, networks, maxHit, after)
    assert.ok(result)
    assert.equal(result.totals.spentCents[power], 22 * power)
    assert.equal(result.totals.lifetimeCents, totals.lifetimeCents + 22 * power)
    assert.equal(result.totals.hitCount, totals.hitCount + 1)
  }
})

test('importación: prioriza el cupo x1 previo, no mezcla cuentas ni reutiliza días anteriores', (t) => {
  const local = installSimulatedWindow(t)
  const now = Date.parse('2026-11-16T12:00:00Z')
  const scope = 'user.power-x1-test'
  const key = `bullion.demo.state.v1.${scope}.power-x1-budget`
  const initial = createDefaultDemoState()
  saveDemoState({ ...initial, eventHistory: [verifiedEvent(now, 0.98)] }, scope)
  assert.deepEqual(readLegacyX1Budget(scope, now), { day: '2026-11-16', spentCents: 98 })
  local.set(key, JSON.stringify({ day: '2026-11-16', spentCents: 187 }))
  assert.deepEqual(readLegacyX1Budget(scope, now), { day: '2026-11-16', spentCents: 187 })
  assert.deepEqual(readLegacyX1Budget('user.other-account', now), { day: '2026-11-16', spentCents: 0 })
  assert.deepEqual(readLegacyX1Budget(scope, now + 86_400_000), { day: '2026-11-17', spentCents: 0 })
  local.set(key, 'invalid')
  assert.deepEqual(readLegacyX1Budget(scope, now), { day: '2026-11-16', spentCents: 400 })
})
