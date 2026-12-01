import type {
  CategoryDefinition,
  CategoryId,
  SimEvent,
  SpeedMultiplier,
} from '@/lib/types'

export const CATEGORIES: Record<CategoryId, CategoryDefinition> = {
  BTC: {
    id: 'BTC',
    name: 'Serie Alfa',
    tag: 'NÚCLEO-A',
    colorVar: 'var(--cat-btc)',
    unitValue: 31250,
    minAmount: 0.00001,
    maxAmount: 0.0015,
    decimals: 4,
  },
  ETH: {
    id: 'ETH',
    name: 'Serie Beta',
    tag: 'MALLA-B',
    colorVar: 'var(--cat-eth)',
    unitValue: 2140,
    minAmount: 0.0001,
    maxAmount: 0.023,
    decimals: 4,
  },
  LTC: {
    id: 'LTC',
    name: 'Serie Gamma',
    tag: 'FLUJO-G',
    colorVar: 'var(--cat-ltc)',
    unitValue: 82,
    minAmount: 0.01,
    maxAmount: 0.6,
    decimals: 3,
  },
  DOGE: {
    id: 'DOGE',
    name: 'Serie Delta',
    tag: 'PULSO-D',
    colorVar: 'var(--cat-doge)',
    unitValue: 0.09,
    minAmount: 1,
    maxAmount: 500,
    decimals: 2,
  },
  SOL: {
    id: 'SOL',
    name: 'Serie Sigma',
    tag: 'RÁFAGA-S',
    colorVar: 'var(--cat-sol)',
    unitValue: 96,
    minAmount: 0.01,
    maxAmount: 0.5,
    decimals: 3,
  },
  XMR: {
    id: 'XMR',
    name: 'Serie Omega',
    tag: 'SOMBRA-O',
    colorVar: 'var(--cat-xmr)',
    unitValue: 148,
    minAmount: 0.01,
    maxAmount: 0.33,
    decimals: 3,
  },
}

export const CATEGORY_IDS: CategoryId[] = ['BTC', 'ETH', 'LTC', 'DOGE', 'SOL', 'XMR']

export const DEFAULT_ACTIVE_CATEGORIES: CategoryId[] = ['BTC', 'ETH', 'LTC']

export const SPEEDS: Record<
  SpeedMultiplier,
  { label: string; name: string; intervalMs: number; baseRate: number }
> = {
  1: { label: '1x', name: 'DEFAULT', intervalMs: 10000, baseRate: 0.1 },
  2: { label: 'x2', name: 'POWER', intervalMs: 7000, baseRate: 0.14 },
  4: { label: 'x4', name: 'POWER', intervalMs: 5000, baseRate: 0.2 },
  8: { label: 'x8', name: 'POWER', intervalMs: 3200, baseRate: 0.31 },
  12: { label: 'x12', name: 'PRO', intervalMs: 2200, baseRate: 0.45 },
}

export const SPEED_OPTIONS: SpeedMultiplier[] = [1, 2, 4, 8, 12]

export const BASIC_X1_PROFILE = {
  timezone: 'America/Argentina/Buenos_Aires',
  dailyMaxCents: 400,
  hitValueUsd: { min: 0.03, max: 0.22 },
  intervalMs: { min: 12 * 60_000, max: 95 * 60_000 },
} as const

export const MAX_EVENTS_IN_MEMORY = 100
export const MAX_EVENTS_PERSISTED = 60
export const MAX_TERMINAL_LINES = 200

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === 'string' && value in CATEGORIES
}

export function isSpeed(value: unknown): value is SpeedMultiplier {
  return value === 1 || value === 2 || value === 4 || value === 8 || value === 12
}

/** Valores aleatorios precalculados: permiten que el reducer sea puro. */
export interface EventSeed {
  categoryRoll: number
  amountRoll: number
  statusRoll: number
  failRoll: number
  importantRoll: number
  rateRoll: number
  hex: string
}

function randomHex(length: number): string {
  let out = ''
  for (let i = 0; i < length; i += 1) {
    out += Math.floor(Math.random() * 16)
      .toString(16)
      .toUpperCase()
  }
  return out
}

export function createEventSeed(): EventSeed {
  return {
    categoryRoll: Math.random(),
    amountRoll: Math.random(),
    statusRoll: Math.random(),
    failRoll: Math.random(),
    importantRoll: Math.random(),
    rateRoll: Math.random(),
    hex: randomHex(10),
  }
}

export function createSimId(): string {
  return `EVT-${randomHex(10)}`
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

const argentinaDayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: BASIC_X1_PROFILE.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function argentinaDayKey(timestamp: number): string {
  const parts = argentinaDayFormatter.formatToParts(new Date(timestamp))
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value
  return `${year}-${month}-${day}`
}

export type BasicPower = 1 | 2

const BASIC_DAILY_CAPS_CENTS: Record<BasicPower, readonly number[]> = {
  1: [0, 100, 200, 300, 400, 400, 400],
  2: [0, 200, 400, 600, 750, 800, 800],
}

export function isBasicPower(speed: SpeedMultiplier): speed is BasicPower {
  return speed === 1 || speed === 2
}

export function basicProfileDailyCapCents(activeCategories: readonly CategoryId[], power: BasicPower = 1): number {
  return BASIC_DAILY_CAPS_CENTS[power][CATEGORY_IDS.filter((id) => activeCategories.includes(id)).length]
}

export function legacyBasicProfileSpentCents(events: SimEvent[], day: string): number {
  // El historial anterior no identifica la potencia del HIT: al migrar, no se vuelve a otorgar cupo ya consumido.
  return Math.min(BASIC_X1_PROFILE.dailyMaxCents, events.reduce((total, event) => {
    if (event.status !== 'VERIFIED' || event.value <= 0 || Math.abs(event.timestamp) > 8.64e15 || argentinaDayKey(event.timestamp) !== day) return total
    return total + Math.round(event.value * 100)
  }, 0))
}

export function nextBasicProfileIntervalMs(roll: number = Math.random()): number {
  const { min, max } = BASIC_X1_PROFILE.intervalMs
  const normalized = Math.min(1, Math.max(0, roll))
  return Math.round(min + normalized * normalized * (max - min))
}

export function buildBasicProfileEvent(
  seed: EventSeed,
  activeCategories: readonly CategoryId[],
  now: number,
  spentCents: number,
  power: BasicPower = 1,
): SimEvent | null {
  const remainingCents = basicProfileDailyCapCents(activeCategories, power) - spentCents
  if (remainingCents <= 0) return null
  const category = activeCategories[Math.min(activeCategories.length - 1, Math.floor(seed.categoryRoll * activeCategories.length))]
  const def = CATEGORIES[category]
  const { min, max } = BASIC_X1_PROFILE.hitValueUsd
  const naturalCents = Math.round((min + seed.amountRoll * seed.amountRoll * (max - min)) * 100 * power)
  const value = Math.min(naturalCents, remainingCents) / 100
  return {
    id: `EVT-${seed.hex}`,
    timestamp: now,
    category,
    amount: round(value / def.unitValue, Math.max(def.decimals, 8)),
    value,
    status: 'VERIFIED',
    reviewed: false,
    important: seed.importantRoll < 0.08,
    willFail: false,
  }
}

export function buildEvent(
  seed: EventSeed,
  activeCategories: CategoryId[],
  now: number,
): SimEvent {
  const pool = activeCategories.length > 0 ? activeCategories : CATEGORY_IDS
  const category = pool[Math.min(pool.length - 1, Math.floor(seed.categoryRoll * pool.length))]
  const def = CATEGORIES[category]
  const amount = round(
    def.minAmount + seed.amountRoll * (def.maxAmount - def.minAmount),
    def.decimals,
  )
  return {
    id: `EVT-${seed.hex}`,
    timestamp: now,
    category,
    amount,
    value: round(amount * def.unitValue, 2),
    status: 'VERIFIED',
    reviewed: false,
    important: seed.importantRoll < 0.22,
    willFail: false,
  }
}

/** Modo Grabación DEMO: HITS espaciados de forma irregular, con importes USD 200-1000. */
export const DEMO_HIT_INTERVAL_MS = { min: 35_000, max: 85_000 } as const

const DEMO_HIT_TIERS = [
  { upTo: 0.6, min: 200, max: 450 },
  { upTo: 0.9, min: 450, max: 700 },
  { upTo: 1, min: 700, max: 1000 },
] as const

export function nextDemoIntervalMs(): number {
  const { min, max } = DEMO_HIT_INTERVAL_MS
  return Math.round(min + Math.random() * (max - min))
}

export function demoHitValue(tierRoll: number, valueRoll: number): number {
  const tier = DEMO_HIT_TIERS.find((t) => tierRoll < t.upTo) ?? DEMO_HIT_TIERS[DEMO_HIT_TIERS.length - 1]
  const value = round(tier.min + valueRoll * (tier.max - tier.min), 2)
  return Math.min(tier.max, Math.max(tier.min, value))
}

export function buildDemoEvent(
  seed: EventSeed,
  activeCategories: CategoryId[],
  now: number,
): SimEvent {
  const pool = activeCategories.length > 0 ? activeCategories : CATEGORY_IDS
  const category = pool[Math.min(pool.length - 1, Math.floor(seed.categoryRoll * pool.length))]
  const def = CATEGORIES[category]
  const value = demoHitValue(seed.statusRoll, seed.amountRoll)
  return {
    id: `EVT-${seed.hex}`,
    timestamp: now,
    category,
    amount: round(value / def.unitValue, Math.max(def.decimals, 4)),
    value,
    status: 'VERIFIED',
    reviewed: false,
    important: false,
    willFail: false,
  }
}

export function formatAmount(amount: number, category: CategoryId): string {
  const configuredDecimals = CATEGORIES[category].decimals
  const decimals = amount > 0 && amount < 10 ** -configuredDecimals ? 8 : configuredDecimals
  return `+${amount.toFixed(decimals)} ${category}`
}

export function computeProcessRate(speed: SpeedMultiplier, roll: number): number {
  return round(SPEEDS[speed].baseRate * (0.9 + roll * 0.2), 2)
}

export interface SampleField {
  label: string
  value: string
}

export function generateSampleData(): SampleField[] {
  const digits = (n: number) =>
    Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('')
  return [
    { label: 'SESSION', value: `SESSION-${randomHex(4)}` },
    { label: 'NODE', value: `NODE-${digits(2)}` },
    { label: 'PROCESS', value: `PROC-${randomHex(4)}` },
    { label: 'TASK', value: `TASK-${randomHex(4)}` },
    { label: 'SEQUENCE', value: digits(6) },
  ]
}
