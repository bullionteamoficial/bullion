import { PRICING_VERSION, quote, type Quote } from './pricing'

export const ALL_NETWORKS_COUNT = 6

export type ContactChannel = 'whatsapp' | 'telegram' | 'email'

export type CommercialSnapshot = {
  licenseType: 'network' | 'multi_chain'
  welcome: boolean
  initialPrice: number | null
  renewalPrice: number | null
  pricePending: boolean
  pricingVersion: string
}

/**
 * Converts persisted request data (networks as codes, powers as 2/4/8/12) into a Quote.
 * Six Networks are always Multi-Chain, matching how the configurator stores it.
 */
export function quoteForRequest(networks: readonly string[], powers: readonly number[], welcome: boolean): Quote {
  const multi = networks.length >= ALL_NETWORKS_COUNT
  return quote({
    networkCount: multi ? 0 : networks.length,
    multi,
    powers: powers.map(power => `x${power}`),
    welcome,
  })
}

/** What gets stored with a new request. Computed on the server; the browser never supplies prices. */
export function commercialSnapshot(networks: readonly string[], powers: readonly number[], welcomeRequested: boolean): CommercialSnapshot {
  const q = quoteForRequest(networks, powers, welcomeRequested)
  return {
    licenseType: q.multi ? 'multi_chain' : 'network',
    welcome: q.welcomeApplied,
    initialPrice: q.networkCount > 0 ? q.firstMonth : null,
    renewalPrice: q.networkCount > 0 ? q.renewal : null,
    pricePending: q.pending,
    pricingVersion: PRICING_VERSION,
  }
}

export type AuthorizedAmount =
  | { kind: 'fixed'; amount: number; welcomeApplied: boolean }
  | { kind: 'manual'; welcomeApplied: boolean }

/**
 * The amount an administrator may confirm for the first month.
 * Welcome only counts when it was explicitly approved. When any component has no public price
 * (x4/x8/x12, or x2 outside a single Network) the amount is entered manually, never invented.
 */
export function authorizedFirstMonth(networks: readonly string[], powers: readonly number[], welcomeApproved: boolean): AuthorizedAmount {
  const q = quoteForRequest(networks, powers, welcomeApproved)
  if (q.pending || q.networkCount === 0) return { kind: 'manual', welcomeApplied: q.welcomeApplied }
  return { kind: 'fixed', amount: q.firstMonth, welcomeApplied: q.welcomeApplied }
}

/** The standard renewal amount for an existing client; Welcome never applies to a renewal. */
export function authorizedRenewal(networks: readonly string[], powers: readonly number[]): { kind: 'fixed'; amount: number } | { kind: 'manual' } {
  const q = quoteForRequest(networks, powers, false)
  if (q.pending || q.networkCount === 0) return { kind: 'manual' }
  return { kind: 'fixed', amount: q.renewal }
}

export type AmountCheck = { ok: true; amount: number } | { ok: false; reason: 'price_mismatch' | 'amount_required' }

/** Validates what the admin typed against the server-side authorized amount. */
export function checkAmount(authorized: AuthorizedAmount | { kind: 'fixed'; amount: number } | { kind: 'manual' }, submitted: number | null): AmountCheck {
  if (authorized.kind === 'fixed') {
    if (submitted !== null && submitted !== authorized.amount) return { ok: false, reason: 'price_mismatch' }
    return { ok: true, amount: authorized.amount }
  }
  if (submitted === null || !Number.isFinite(submitted) || submitted < 0 || submitted > 100000) return { ok: false, reason: 'amount_required' }
  return { ok: true, amount: Math.round(submitted * 100) / 100 }
}

export function parseAmount(value: FormDataEntryValue | null): number | null {
  if (typeof value !== 'string' || value.trim() === '') return null
  const parsed = Number(value.replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : null
}

/** Telegram usernames: 5-32 letters, digits or underscores, stored with a leading @. */
export function normalizeTelegramHandle(raw: string): string | null {
  const value = raw.trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@/, '')
  return /^[A-Za-z0-9_]{5,32}$/.test(value) ? `@${value}` : null
}

export type UtmParams = { utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_content?: string }

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const

/** Accepts only short, plain campaign tokens; anything else is dropped. */
export function sanitizeUtm(input: Partial<Record<(typeof UTM_KEYS)[number], unknown>>): UtmParams {
  const clean: UtmParams = {}
  for (const key of UTM_KEYS) {
    const value = input[key]
    if (typeof value !== 'string') continue
    const trimmed = value.trim().slice(0, 100)
    if (/^[\w .:+\-/%]{1,100}$/.test(trimmed)) clean[key] = trimmed
  }
  return clean
}
