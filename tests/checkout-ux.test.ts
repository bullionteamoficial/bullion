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
  assert.match(welcome, /Aplicada automáticamente/)
})

test('automatic Welcome reaches server-priced checkout without approval', () => {
  const checkout = read('app/api/checkout/route.ts')
  const panel = read('components/crypto-checkout-panel.tsx')
  assert.match(checkout, /welcome_already_used/)
  assert.match(checkout, /commercialSnapshot\(networks as string\[\],powers as number\[\],welcome\)/)
  assert.match(checkout, /quote\.pricingVersion \+ \(welcome \? '-welcome' : ''\)/)
  assert.match(panel, /welcome:q\.welcomeApplied/)
  assert.match(panel, /!q\.pending/)
})

test('public commercial copy describes direct BEP20 checkout and keeps quoted configurations separate', () => {
  const copy = read('lib/content.ts')
  const welcome = read('components/license-welcome.tsx')
  const accountEmail = read('lib/account-welcome.ts')
  const salesEmail = read('lib/request-sales-mail.ts')
  const audited = [copy, welcome, accountEmail, salesEmail].join('\n')

  assert.match(copy, /Direct checkout uses USDT on BNB Smart Chain \(BEP20\)/)
  assert.match(copy, /El checkout directo usa USDT por BNB Smart Chain \(BEP20\)/)
  assert.match(copy, /Configurations without a public price remain available by quote/)
  assert.match(copy, /Las configuraciones sin precio público siguen disponibles a cotizar/)
  assert.match(accountEmail, /se activará automáticamente después de verificar válidamente el pago/)
  assert.match(salesEmail, /No necesitás aprobación manual/)

  for (const stale of [
    'Automatic online checkout is not available yet',
    'El pago online automático todavía no está disponible',
    'Coordinate with BullionTeam',
    'Coordinar con BullionTeam',
    'Continue with my request',
    'Continuar con mi solicitud',
    'Self-service license purchase',
    'Compra de licencias en autoservicio',
  ]) {
    assert.doesNotMatch(audited, new RegExp(stale))
  }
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
  assert.match(selection, /welcome: !multi && selection\.networks\.length === 1/)
  assert.doesNotMatch(offer, /type="checkbox"/)
  assert.match(checkout, /const welcome = networks\.length === 1/)
  assert.match(checkout, /welcome_already_used/)
})

test('hero retains BULLION mask and links to dashboard demo without dropping crypto checkout', () => {
  const hero = read('components/hero.tsx')
  assert.match(hero, /bullion-mask-transparent\.png/)
  assert.match(hero, /href="\/how-it-works#dashboard-demo"/)
  assert.match(read('components/crypto-checkout-panel.tsx'), /isTron\?'TRC20':'BEP20'/)
})


test('checkout describes illustrative performance and license access before any payment controls', () => {
  const panel = read('components/crypto-checkout-panel.tsx')
  const notice = panel.indexOf('id="checkout-license-disclosure"')
  const create = panel.indexOf('onClick={createOrder}')
  const wallet = panel.indexOf('{order.address}')
  assert.ok(notice >= 0 && create > notice && wallet > notice)
  assert.ok(panel.includes('Rendimiento estimado según tu potencia'))
  assert.ok(panel.includes('Los valores de rendimiento son ilustrativos y no representan ganancias reales de minería ni fondos disponibles para retirar. La compra corresponde a una licencia de acceso al software.'))
  assert.ok(panel.includes('Performance values are illustrative and do not represent actual mining earnings or funds available for withdrawal. Your purchase is a software access license.'))
})


test('help and how-it-works distinguish illustrative values from withdrawable funds', () => {
  const copy = read('lib/content.ts')
  assert.ok(!copy.includes('Withdraw available cryptocurrency manually to your own wallet.'))
  assert.ok(!copy.includes('Las criptomonedas disponibles pueden ser retiradas manualmente'))
  assert.ok(copy.includes('No envíes fondos adicionales para desbloquear el retiro de valores ilustrativos.'))
  assert.ok(copy.includes('Do not send additional funds to unlock a withdrawal of illustrative values.'))
})
