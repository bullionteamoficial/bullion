import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read=(path:string)=>readFileSync(path,'utf8')

test('NOWPayments guidance appears early and at conversion checkpoints',()=>{
 const help=read('components/crypto-payment-help.tsx')
 assert.match(help,/Necesitás ayuda con NOWPayments/)
 assert.match(help,/WhatsApp/)
 assert.match(help,/Telegram/)
 assert.match(help,/\/guia-pago-cripto/)
 for(const path of ['components/hero.tsx','components/configurator.tsx','components/crypto-checkout-panel.tsx','components/final-cta.tsx']){
  assert.match(read(path),/<CryptoPaymentHelp/)
 }
})

test('public bilingual checkout guide covers exact payment amount and safety',()=>{
 const guide=read('components/crypto-payment-guide.tsx')
 const route=read('app/(site)/guia-pago-cripto/page.tsx')
 assert.match(route,/<CryptoPaymentGuide/)
 assert.match(guide,/In NOWPayments, choose BTC, ETH or USDT/)
 assert.match(guide,/En NOWPayments seleccioná BTC, ETH o USDT/)
 assert.doesNotMatch(guide,/BEP20/)
 assert.match(guide,/frase semilla/)
 assert.match(guide,/amount/)
 assert.ok(guide.includes('<CryptoPaymentHelp location="crypto-guide-end"'))
 const support=read('components/crypto-payment-help.tsx')
 assert.ok(support.includes('href={buildWhatsAppLink(message)}'))
 assert.ok(support.includes('href={TELEGRAM_URL}'))
})

test('the retired checkout cannot allocate a direct order and its monitor remains available',()=>{
 const checkout=read('app/api/checkout/route.ts')
 const server=read('lib/crypto/server.ts')
 assert.match(checkout,/status: 410/)
 assert.doesNotMatch(checkout,/checkout_create_bep20_order/)
 assert.match(server,/BULLION_CRYPTO_CHECKOUT_ENABLED/)
})

test('complete beginner guide explains exchange checkout, self-custody wallet, fees and exact payment terms',()=>{
 const guide=read('components/crypto-payment-guide.tsx')
 for (const phrase of ['Nunca compraste criptomonedas','Desde un exchange','Desde tu billetera','Copiá los datos de la orden','comisión de retiro','monto neto','NOWPayments']) {
  assert.ok(guide.includes(phrase), 'Missing beginner topic: ' + phrase)
 }
})
