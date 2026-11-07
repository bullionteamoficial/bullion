import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read=(path:string)=>readFileSync(path,'utf8')

test('USDT BEP20 guidance appears early and at conversion checkpoints',()=>{
 const help=read('components/crypto-payment-help.tsx')
 assert.match(help,/Tu licencia se paga con USDT · BEP20/)
 assert.match(help,/WhatsApp/)
 assert.match(help,/Telegram/)
 assert.match(help,/href="\/guia-pago-cripto"/)
 for(const path of ['components/hero.tsx','components/configurator.tsx','components/crypto-checkout-panel.tsx','components/final-cta.tsx']){
  assert.match(read(path),/<CryptoPaymentHelp/)
 }
})

test('public bilingual seven-step guide covers exact payment amount and safety',()=>{
 const guide=read('components/crypto-payment-guide.tsx')
 const route=read('app/(site)/guia-pago-cripto/page.tsx')
 assert.match(route,/<CryptoPaymentGuide/)
 assert.match(guide,/BNB Smart Chain \(BEP20\)/)
 assert.match(guide,/ERC20/)
 assert.match(guide,/TRC20/)
 assert.match(guide,/frase semilla/)
 assert.match(guide,/amount/)
 assert.match(guide,/WhatsApp/)
 assert.match(guide,/Telegram/)
})

test('checkout network contract and server payment validation remain unchanged',()=>{
 const checkout=read('app/api/checkout/route.ts')
 const server=read('lib/crypto/server.ts')
 assert.match(checkout,/assertPaymentRpcReady/)
 assert.match(checkout,/checkout_create_bep20_order/)
 assert.match(server,/BULLION_CRYPTO_CHECKOUT_ENABLED/)
})

test('complete beginner guide explains exchange checkout, self-custody wallet, fees and exact payment terms',()=>{
 const guide=read('components/crypto-payment-guide.tsx')
 for (const phrase of ['Nunca compraste criptomonedas','Opción A · Comprar y enviar desde un exchange','Opción B · Ya tenés USDT en tu billetera','Cómo leer tu orden de BULLION','Comisión de retiro','monto neto','BNB Smart Chain']) {
  assert.ok(guide.includes(phrase), 'Missing beginner topic: ' + phrase)
 }
})
