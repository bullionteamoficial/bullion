/**
 * Single source of truth for BULLION commercial pricing.
 * Every UI, message, server action and database snapshot must derive amounts from here.
 */

export const PRICING_VERSION = '2026-11-welcome-v1'

export const PRICING = {
  /** Individual Network, per month, Power x1 included. */
  network: 99,
  /** First month of a single Network under the Welcome offer. */
  welcomeFirstMonth: 49,
  /** Multi-Chain (all six Networks), per month. */
  multiChain: 495,
  /** Power x2 add-on, per month. */
  powerX2: 99,
} as const

export const WELCOME_SAVING = PRICING.network - PRICING.welcomeFirstMonth

/** Powers that have no public price: always "Consultar precio". */
export const QUOTED_POWERS = ['x4', 'x8', 'x12'] as const

export type QuoteInput = {
  /** Number of individual Networks selected (ignored when `multi`). */
  networkCount: number
  multi: boolean
  powers: readonly string[]
  welcome: boolean
}

export type Quote = {
  networkCount: number
  multi: boolean
  hasX2: boolean
  /** The customer asked for Welcome. */
  welcomeRequested: boolean
  /** Welcome is reflected in `firstMonth`. */
  welcomeApplied: boolean
  /** Why a requested Welcome was not applied. */
  welcomeBlockedBy: 'multi' | 'no-network' | null
  /** Known recurring amount for the Networks, from the 2nd month. */
  networkRenewal: number
  /** Known amount for the Networks during the first month. */
  networkFirstMonth: number
  /** Power x2 amount when its scope is defined; null when pending or not selected. */
  x2Amount: number | null
  /** x2 was selected but its price for this combination is not defined yet. */
  x2Pending: boolean
  quotedPowers: string[]
  /** Known total for the first month (excludes anything pending). */
  firstMonth: number
  /** Known total from the second month (excludes anything pending). */
  renewal: number
  /** At least one component has no defined price. */
  pending: boolean
}

export function quote({ networkCount, multi, powers, welcome }: QuoteInput): Quote {
  const count = multi ? 6 : Math.max(0, Math.floor(networkCount))
  const hasX2 = powers.includes('x2')
  const quotedPowers = QUOTED_POWERS.filter(power => powers.includes(power))

  const networkRenewal = multi ? PRICING.multiChain : count * PRICING.network
  const welcomeBlockedBy = !welcome ? null : multi ? 'multi' : count < 1 ? 'no-network' : null
  const welcomeApplied = welcome && welcomeBlockedBy === null
  const networkFirstMonth = welcomeApplied ? networkRenewal - PRICING.network + PRICING.welcomeFirstMonth : networkRenewal

  // x2 has a defined price only for a single Network; other scopes are quoted by BullionTeam.
  const x2Defined = hasX2 && !multi && count === 1
  const x2Amount = x2Defined ? PRICING.powerX2 : null
  const x2Pending = hasX2 && !x2Defined

  return {
    networkCount: count,
    multi,
    hasX2,
    welcomeRequested: welcome,
    welcomeApplied,
    welcomeBlockedBy,
    networkRenewal,
    networkFirstMonth,
    x2Amount,
    x2Pending,
    quotedPowers,
    firstMonth: networkFirstMonth + (x2Amount ?? 0),
    renewal: networkRenewal + (x2Amount ?? 0),
    pending: x2Pending || quotedPowers.length > 0,
  }
}

export function money(value: number, lang: 'es' | 'en') {
  return lang === 'es' ? `USD ${value}` : `$${value}`
}

/** Plain data snapshot stored with each request. */
export function pricingSnapshot(q: Quote) {
  return {
    initial_price_usd: q.networkCount > 0 ? q.firstMonth : null,
    renewal_price_usd: q.networkCount > 0 ? q.renewal : null,
    price_pending: q.pending,
    welcome_requested: q.welcomeRequested,
    pricing_version: PRICING_VERSION,
  }
}
