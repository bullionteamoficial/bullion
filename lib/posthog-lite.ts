/**
 * Minimal first-party PostHog event adapter.
 * No third-party JavaScript, session replay, cookie, network request, or
 * identifier is created unless the operator configures the free PostHog
 * project AND the visitor explicitly opts in.
 */
const CONSENT_KEY = 'bullion:posthog-consent:v1'
const ID_KEY = 'bullion:posthog-anon:v1'

const TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ?? ''
const REGION = process.env.NEXT_PUBLIC_POSTHOG_REGION === 'eu' ? 'eu' : 'us'
const ENABLED = process.env.NEXT_PUBLIC_BULLION_POSTHOG_ENABLED === 'true' && /^phc_[A-Za-z0-9_-]+$/.test(TOKEN)

export type MeasurementConsent = 'accepted' | 'declined' | null
export function posthogAvailable() { return ENABLED }

export function measurementConsent(): MeasurementConsent {
  if (typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(CONSENT_KEY)
    return value === 'accepted' || value === 'declined' ? value : null
  } catch {
    return null
  }
}

export function updateMeasurementConsent(choice: Exclude<MeasurementConsent, null>) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CONSENT_KEY, choice)
    if (choice === 'declined') window.localStorage.removeItem(ID_KEY)
    window.dispatchEvent(new Event('bullion:measurement-consent'))
  } catch { /* Fail closed when consent cannot be persisted. */ }
}

function anonymousId(): string | null {
  if (!ENABLED || measurementConsent() !== 'accepted') return null
  try {
    let id = window.localStorage.getItem(ID_KEY)
    if (!id) {
      id = window.crypto.randomUUID()
      window.localStorage.setItem(ID_KEY, id)
    }
    return id
  } catch { return null }
}

/** Only event names and a narrow set of authored, non-PII dimensions. */
export function captureBullionEvent(event: string, fields: Record<string, string | number | boolean> = {}) {
  if (!ENABLED || !/^[a-z][a-z0-9_]{1,63}$/.test(event) || typeof window === 'undefined') return
  const distinctId = anonymousId()
  if (!distinctId) return
  const properties: Record<string, string | number | boolean> = {}
  for (const [key,value] of Object.entries(fields).slice(0, 6)) {
    if (!['location', 'area', 'kind'].includes(key)) continue
    if (typeof value !== 'string' || !/^[a-z0-9_-]{1,40}$/i.test(value)) continue
    properties[key] = value
  }
  // Do not use raw URLs, email, IDs, form inputs, payment amounts, or stacks.
  void fetch(`https://${REGION}.i.posthog.com/i/v0/e/`, {
    method: 'POST',
    mode: 'cors',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: TOKEN,
      event,
      distinct_id: distinctId,
      properties: { ...properties, $process_person_profile: false },
    }),
  }).catch(() => { /* External analytics must never break the product. */ })
}
