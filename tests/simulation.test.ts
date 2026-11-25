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
import { createDefaultDemoState, saveDemoState, updateBasicProfileBudget } from '../lib/storage'
import type { CategoryId, SimEvent } from '../lib/types'

function installSimulatedWindow(t: TestContext, local = new Map<string, string>()) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const locks = new Map<string, Promise<unknown>>()
  const reload = (writable = true) => Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      navigator: {
        locks: {
          request(name: string, callback: () => unknown) {
            const result = (locks.get(name) ?? Promise.resolve()).then(callback)
            locks.set(name, result.catch(() => undefined))
            return result
          },
        },
      },
      localStorage: {
        getItem: (key: string) => local.get(key) ?? null,
        setItem: (key: string, value: string) => {
          if (!writable) throw new Error('Storage is not writable')
          local.set(key, value)
        },
      },
    },
  })
  reload()
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'window', previous)
    else Reflect.deleteProperty(globalThis, 'window')
  })
  return reload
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

for (const [index, expectedCents] of [100, 200, 300, 400, 400, 400].entries()) {
  const count = index + 1
  test(`Power x1: todas las combinaciones de ${count} Networks comparten ${expectedCents} centavos`, () => {
    const now = Date.parse('2026-11-16T12:00:00Z')
    for (let mask = 1; mask < 2 ** CATEGORY_IDS.length; mask += 1) {
      const active = CATEGORY_IDS.filter((_, bit) => mask & (1 << bit))
      if (active.length !== count) continue
      assert.equal(basicProfileDailyCapCents(active), expectedCents)
      const seen = new Set<string>()
      let spent = 0
      for (let hit = 0; hit < 50; hit += 1) {
        const position = hit % count
        const event = buildBasicProfileEvent({ ...seed, amountRoll: 1, categoryRoll: (position + 0.5) / count }, active, now, spent)
        if (!event) break
        assert.equal(event.category, active[position])
        seen.add(event.category)
        spent += Math.round(event.value * 100)
        assert.ok(spent <= expectedCents)
      }
      assert.equal(spent, expectedCents)
      assert.deepEqual([...seen], active)
      assert.equal(buildBasicProfileEvent(seed, active, now, spent), null)
    }
  })
}

test('el cupo x1 persiste sin depender del historial, no se comparte entre usuarios y cambia a medianoche argentina', async (t) => {
  const reload = installSimulatedWindow(t)
  const scope = 'user.power-x1-test'
  const clockBefore = () => Date.parse('2026-11-16T02:59:59Z')
  const clockAfter = () => Date.parse('2026-11-16T03:00:00Z')
  const makeHit = (active: CategoryId[]) => (now: number, spent: number) =>
    buildBasicProfileEvent({ ...seed, amountRoll: 1 }, active, now, spent)
  const existing = createDefaultDemoState()
  saveDemoState({ ...existing, eventHistory: [verifiedEvent(clockBefore(), 0.98)] }, scope)
  await updateBasicProfileBudget(scope, undefined, clockBefore)
  saveDemoState(existing, scope)

  const last = await updateBasicProfileBudget(scope, makeHit(['SOL']), clockBefore)
  assert.equal(last?.value, 0.02)
  assert.equal(last?.category, 'SOL')
  assert.equal(await updateBasicProfileBudget(scope, makeHit(['ETH']), clockBefore), null)
  assert.equal((await updateBasicProfileBudget(scope, makeHit(['ETH', 'XMR']), clockBefore))?.value, 0.22)
  assert.equal(await updateBasicProfileBudget(scope, makeHit(['XMR']), clockBefore), null)
  assert.equal((await updateBasicProfileBudget('user.other-test', makeHit(['BTC']), clockBefore))?.value, 0.22)

  reload()
  assert.equal(await updateBasicProfileBudget(scope, makeHit(['SOL']), clockBefore), null)
  assert.equal((await updateBasicProfileBudget(scope, makeHit(['SOL']), clockAfter))?.value, 0.22)
  assert.equal(await updateBasicProfileBudget(scope, makeHit(['SOL']), clockBefore), null)
})

test('dos pestañas comparten un máximo absoluto de USD 4 y sin persistencia no se emiten HITS', async (t) => {
  const reload = installSimulatedWindow(t)
  const scope = 'user.concurrent-test'
  const clock = () => Date.parse('2026-11-16T12:00:00Z')
  const hit = (now: number, spent: number) => buildBasicProfileEvent({ ...seed, amountRoll: 1 }, CATEGORY_IDS, now, spent)
  const events = await Promise.all(Array.from({ length: 25 }, () => updateBasicProfileBudget(scope, hit, clock)))
  assert.equal(events.reduce((cents, event) => cents + Math.round((event?.value ?? 0) * 100), 0), 400)
  assert.equal(await updateBasicProfileBudget(scope, hit, clock), null)

  reload(false)
  assert.equal(await updateBasicProfileBudget('user.unavailable', hit, clock), null)
})
