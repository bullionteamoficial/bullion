import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (path: string) => readFileSync(path, 'utf8')

test('purchase CTA is localized in Spanish and English', () => {
  const copy = read('lib/pricing-copy.ts')
  assert.match(copy, /buyLicense: 'Comprá tu licencia y empezá a minar ahora'/)
  assert.match(copy, /buyLicense: 'Buy your license and start mining now'/)
})

test('main hero and final CTA lead to existing plan configurator', () => {
  const hero = read('components/hero.tsx')
  const final = read('components/final-cta.tsx')
  assert.match(hero, /href="\/plans#configurator" event="cta_buy_license"/)
  assert.match(hero, /\{offer\.buyLicense\}/)
  assert.match(final, /href="\/plans#configurator" event="cta_buy_license"/)
  assert.match(final, /\{buyLabel\}/)
})

test('mobile CTA links to purchase flow without replacing member dashboard', () => {
  const mobile = read('components/mobile-cta-bar.tsx')
  assert.match(mobile, /authenticated \? "\/dashboard" : "\/plans#configurator"/)
  assert.match(mobile, /authenticated \? "cta_dashboard" : "cta_buy_license"/)
})

test('purchase CTA rollout does not bypass payment safety switch', () => {
  const server = read('lib/crypto/server.ts')
  assert.match(server, /process\.env\.BULLION_CRYPTO_CHECKOUT_ENABLED === 'true'/)
})
