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
  assert.match(configurator, /const needsAdvisor = price\.pending/)
  assert.match(configurator, /const readyToPay = hasNetwork && !needsAdvisor/)
  assert.match(configurator, /readyToPay \? \(/)
  assert.match(configurator, /href="\/register" event="cta_buy_license"/)
  assert.match(configurator, /Continuar al pago/)
  assert.match(dashboard, /cryptoCheckoutEnabled=\{checkoutEnabled\(\)\}/)
  assert.match(checkout, /if \(!checkoutEnabled\(\)\) return disabled\(\)/)
  assert.match(checkout, /const welcome = networks\.length === 1/)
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

test('support is secondary and Welcome checkout is self-service for eligible first Network', () => {
  const configurator = read('components/configurator.tsx')
  const welcome = read('components/welcome-offer.tsx')
  assert.match(configurator, /Consultar esta selección/)
  assert.match(configurator, /trackCta\('cta_configurator_telegram'/)
  assert.match(welcome, /Descuento aplicado\. Podés continuar al pago/)
})

test('automatic Welcome reaches server-priced checkout without approval', () => {
  const checkout = read('app/api/checkout/route.ts')
  const panel = read('components/crypto-checkout-panel.tsx')
  assert.match(checkout, /welcome_single_network_only/)
  assert.match(checkout, /welcome_already_used/)
  assert.match(checkout, /commercialSnapshot\(networks as string\[\],powers as number\[\],welcome\)/)
  assert.match(checkout, /quote\.pricingVersion \+ \(welcome \? '-welcome' : ''\)/)
  assert.match(panel, /welcome:q\.welcomeApplied/)
  assert.match(panel, /!q\.pending/)
})

test('how-it-works page embeds the actual interactive dashboard preview', () => {
  const hero = read('components/hero.tsx')
  const how = read('components/pages/how-it-works.tsx')
  assert.match(hero, /href="\/how-it-works#dashboard-demo"/)
  assert.match(how, /<DashboardPreview \/>/)
})

test('automatic introductory price is applied by selection, never a checkbox', () => {
  const selection = read('lib/selection.ts')
  const offer = read('components/welcome-offer.tsx')
  const checkout = read('app/api/checkout/route.ts')
  assert.match(selection, /welcome: !multi && networkCount === 1/)
  assert.doesNotMatch(offer, /type="checkbox"/)
  assert.match(checkout, /const welcome = networks\.length === 1/)
  assert.match(checkout, /welcome_already_used/)
})

test('hero retains BULLION mask and links to dashboard demo without dropping crypto checkout', () => {
  const hero = read('components/hero.tsx')
  assert.match(hero, /bullion-mask-transparent\.png/)
  assert.match(hero, /href="\/how-it-works#dashboard-demo"/)
  assert.match(read('components/crypto-checkout-panel.tsx'), /USDT · BEP20/)
})
