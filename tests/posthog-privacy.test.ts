import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

const bridge = readFileSync('lib/posthog-lite.ts', 'utf8')
const consent = readFileSync('components/posthog-consent.tsx', 'utf8')
const proxy = readFileSync('proxy.ts', 'utf8')
const layout = readFileSync('app/layout.tsx', 'utf8')
const analytics = readFileSync('lib/analytics.ts', 'utf8')

describe('optional PostHog privacy boundaries', () => {
  it('requires project token, enable flag and explicit consent before capture', () => {
    assert.match(bridge, /NEXT_PUBLIC_BULLION_POSTHOG_ENABLED === 'true'/)
    assert.match(bridge, /\^phc_/)
    assert.match(bridge, /measurementConsent\(\) !== 'accepted'/)
    assert.match(bridge, /if \(!distinctId\) return/)
    assert.doesNotMatch(layout, /<PostHogConsent \/>/)
    assert.match(readFileSync('app/medicion/page.tsx', 'utf8'), /<PostHogPrivacyStatus \/>/)
    assert.match(readFileSync('components/footer.tsx', 'utf8'), /href="\/medicion"/)
    assert.match(readFileSync('components/posthog-privacy-status.tsx', 'utf8'), /updateMeasurementConsent\('accepted'\)/)
    assert.match(readFileSync('components/posthog-privacy-status.tsx', 'utf8'), /updateMeasurementConsent\('declined'\)/)
  })
  it('forbids session replay, raw errors and session identifiers', () => {
    assert.doesNotMatch(bridge, /posthog-js|session_replay|recording_enabled|sessionStorage|captureException/)
    assert.match(consent, /captureBullionEvent\('client_error', \{ area: safeArea, kind: 'browser' \}\)/)
    assert.match(bridge, /\['location', 'area', 'kind'\]/)
    assert.match(bridge, /\$process_person_profile: false/)
    assert.match(bridge, /api_key: TOKEN/)
    assert.doesNotMatch(bridge, /\btoken: TOKEN/)
    assert.match(bridge, /window\.localStorage\.removeItem\(ID_KEY\)/)
  })
  it('does not add external JavaScript source; only enables exact regional ingestion in CSP', () => {
    assert.match(proxy, /posthogConnect = posthogEnabled/)
    assert.match(proxy, /connect-src.*\$\{posthogConnect\}/)
    assert.doesNotMatch(proxy, /script-src[^\n]*\$\{posthogConnect\}/)
    assert.doesNotMatch(layout, /<PostHogConsent \/>/)
    assert.match(layout, /<ClientErrorMonitor \/>/)
    assert.match(analytics, /captureBullionEvent\(event, \{ location \}\)/)
  })
})
