import assert from 'node:assert/strict'
import test from 'node:test'

import { isBasicX1Profile, permissionsFromAccess } from '../lib/dashboard-permissions'
import {
  BASIC_X1_PROFILE,
  argentinaDayKey,
  basicProfileDailyReferenceUsd,
  basicProfileDailyValue,
  buildBasicProfileEvent,
  nextBasicProfileIntervalMs,
  type EventSeed,
} from '../lib/simulation'
import type { SimEvent } from '../lib/types'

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

test('el perfil básico exige exactamente una Network y solo Power x1', () => {
  assert.equal(isBasicX1Profile(permissionsFromAccess({ networks: ['BTC'], powers: [] })), true)
  assert.equal(isBasicX1Profile(permissionsFromAccess({ networks: ['BTC'], powers: [2] })), false)
  assert.equal(isBasicX1Profile(permissionsFromAccess({ networks: ['BTC', 'ETH'], powers: [] })), false)
  assert.equal(isBasicX1Profile(permissionsFromAccess({ networks: [], powers: [] })), false)
})

test('los intervalos x1 son variables y respetan la configuración', () => {
  const minimum = nextBasicProfileIntervalMs(0)
  const middle = nextBasicProfileIntervalMs(0.5)
  const maximum = nextBasicProfileIntervalMs(1)

  assert.equal(minimum, BASIC_X1_PROFILE.intervalMs.min)
  assert.equal(maximum, BASIC_X1_PROFILE.intervalMs.max)
  assert.ok(middle > minimum && middle < maximum)
})

test('los HITS x1 son pequeños y nunca superan el remanente diario', () => {
  const full = buildBasicProfileEvent(seed, 'BTC', Date.now(), 5)
  const capped = buildBasicProfileEvent(seed, 'BTC', Date.now(), 0.04)

  assert.ok(full)
  assert.ok(full.value >= BASIC_X1_PROFILE.hitValueUsd.min)
  assert.ok(full.value <= BASIC_X1_PROFILE.hitValueUsd.max)
  assert.equal(capped?.value, 0.04)
  assert.equal(buildBasicProfileEvent(seed, 'BTC', Date.now(), 0.009), null)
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

  assert.equal(basicProfileDailyValue([
    verifiedEvent(current, 0.31),
    verifiedEvent(current + 2, 0.27),
    verifiedEvent(previous, 2.4),
    rejected,
  ], current), 0.58)
})

test('la referencia diaria permanece entre USD 1 y USD 5 y varía por fecha', () => {
  const values = Array.from({ length: 12 }, (_, day) =>
    basicProfileDailyReferenceUsd(Date.parse(`2026-11-${String(day + 1).padStart(2, '0')}T12:00:00.000Z`), 'BTC'),
  )

  assert.ok(values.every((value) => value >= 1 && value <= 5))
  assert.ok(new Set(values).size > 1)
})
