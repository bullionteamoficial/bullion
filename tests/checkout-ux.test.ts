import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (path: string) => readFileSync(path, 'utf8')

test('hero and final CTA are concise in both languages', () => {
  const copy = read('lib/pricing-copy.ts')
  assert.match(copy, /buyLicense: 'Comprar licencia'/)
  assert.match(copy, /buyLicense: 'Buy license'/)
  const hero = read('components/hero.tsx')
  const final = read('components/final-cta.tsx')
  assert.match(hero, /\{offer\.buyLicense\}/)
  assert.match(final, /\{buyLabel\}/)
})

test('fixed-price choices go through sign-up to checkout without replacing server checks', () => {
  const configurator = read('components/configurator.tsx')
  const dashboard = read('app/dashboard/page.tsx')
  const checkout = read('app/api/checkout/route.ts')
  assert.match(configurator, /const needsAdvisor = price\.pending \|\| selection\.welcome/)
  assert.match(configurator, /const readyToPay = hasNetwork && !needsAdvisor/)
  assert.match(configurator, /readyToPay \? \(/)
  assert.match(configurator, /href="\/register" event="cta_buy_license"/)
  assert.match(configurator, /Continuar al pago/)
  assert.match(dashboard, /cryptoCheckoutEnabled=\{checkoutEnabled\(\)\}/)
  assert.match(checkout, /if \(!checkoutEnabled\(\)\) return disabled\(\)/)
  assert.match(checkout, /input\.welcome === true/)
  assert.match(checkout, /quote\.pricePending/)
})

test('summary displays first month, monthly renewal and payment method', () => {
  const summary = read('components/selection-summary.tsx')
  const configurator = read('components/configurator.tsx')
  assert.match(summary, /Precio base · primer mes/)
  assert.match(summary, /Renovación mensual/)
  assert.match(configurator, /USDT · BEP20/)
  assert.match(configurator, /Ayuda por WhatsApp/)
})

test('support is secondary and Welcome remains review-only', () => {
  const configurator = read('components/configurator.tsx')
  const welcome = read('components/welcome-offer.tsx')
  assert.match(configurator, /Consultar esta selección/)
  assert.match(configurator, /trackCta\('cta_configurator_telegram'/)
  assert.match(welcome, /La oferta Welcome requiere validación/)
})
