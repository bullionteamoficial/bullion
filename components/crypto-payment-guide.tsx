'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, CircleHelp, Copy, ExternalLink, Info, ShieldCheck, Wallet } from 'lucide-react'
import { CryptoPaymentHelp } from '@/components/crypto-payment-help'
import { useLanguage } from '@/components/language-provider'

const STEPS = {
 es: [
  {title:'Prepará tu cuenta en BULLION',body:'Elegí tu Network y registrate. Antes de enviar dinero, creá la orden en tu dashboard: solo ahí verás la dirección oficial, la red y el monto exacto de tu compra.'},
  {title:'Elegí un servicio de criptomonedas disponible en tu país',body:'Podés usar un exchange o billetera que permita comprar o recibir USDT y retirar USDT por BNB Smart Chain (BEP20). La disponibilidad, los métodos de pago y la verificación de identidad varían por país y proveedor. Revisá sus condiciones y tarifas.'},
  {title:'Conseguí USDT',body:'En ese servicio, elegí USDT (Tether), revisá el tipo de cambio y las comisiones y comprá o recibí suficiente USDT para cubrir el importe de la orden más cualquier comisión de retiro. No necesitás comprar BNB para pagar desde un exchange si este gestiona las comisiones, pero una billetera propia podría requerir BNB para enviar.'},
  {title:'Generá la orden de pago en BULLION',body:'Volvé a tu dashboard y tocá “Crear orden de pago”. Copiá tanto la dirección indicada como el importe exacto en USDT. El importe puede incluir una pequeña referencia de identificación; no lo redondees ni reemplaces por el precio base en USD.'},
  {title:'Elegí la red correcta y enviá',body:'En tu exchange o billetera, seleccioná retirar o enviar USDT, pegá la dirección oficial de la orden y elegí explícitamente BNB Smart Chain (BEP20). Comprobá que el token y la red sean compatibles antes de confirmar. Nunca uses ERC20, TRC20 u otra red para esta orden.'},
  {title:'Verificá que llegue el importe exacto',body:'Si el proveedor descuenta una comisión del importe enviado, ajustá el total para que a la dirección llegue exactamente la cantidad indicada por BULLION. Revisá el resumen del proveedor, la dirección completa y la red. Confirmá solo cuando todo coincida.'},
  {title:'Esperá la confirmación y activación',body:'Regresá a tu orden de BULLION y usá “Actualizar estado” si lo necesitás. La blockchain puede tardar en confirmar la transferencia. No repitas el pago porque el estado tarde en cambiar. Cuando la operación se verifique y apruebe, se activa el acceso correspondiente.'},
 ],
 en: [
  {title:'Set up your BULLION account',body:'Choose your Network and register. Before sending funds, create an order in your dashboard. Only that order provides the official recipient address, network and exact payment amount.'},
  {title:'Choose a crypto service available in your country',body:'Use an exchange or wallet that supports buying or receiving USDT and withdrawing USDT on BNB Smart Chain (BEP20). Supported countries, payment methods and identity checks vary. Check the provider’s terms and fees.'},
  {title:'Get USDT',body:'Select USDT (Tether), check exchange rates and fees, and buy or receive enough for the order plus any withdrawal charges. Exchanges may handle network fees; a self-custody wallet may need BNB for gas.'},
  {title:'Create your BULLION payment order',body:'Return to your dashboard and select “Create payment order”. Copy both the exact USDT amount and the address shown. A small identifying adjustment may be included; do not round the amount or replace it with the base USD price.'},
  {title:'Select the correct network and send',body:'In your provider, select send or withdraw USDT, paste the address assigned to your order and select BNB Smart Chain (BEP20). Confirm the token and network. Do not send via ERC20, TRC20 or another network.'},
  {title:'Check the exact received amount',body:'If a withdrawal fee is deducted from the sent amount, adjust what you send so the recipient receives exactly the amount specified by BULLION. Check the full address, network and final amount before confirming.'},
  {title:'Wait for confirmation and activation',body:'Return to BULLION and refresh your order status if needed. Blockchain confirmations may take time. Do not pay twice just because the status takes time to update. Access is activated after payment verification and approval.'},
 ]
} as const

export function CryptoPaymentGuide() {
 const {lang}=useLanguage()
 const es=lang==='es'
 const steps=STEPS[lang]
 return (
  <div className="mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
   <Link href="/plans#configurator" className="inline-flex items-center gap-2 text-xs font-medium text-gold hover:underline"><ArrowLeft className="size-4" aria-hidden="true"/>{es?'Volver a las licencias':'Back to licenses'}</Link>
   <header className="mt-8 max-w-3xl">
    <p className="eyebrow flex items-center gap-2"><BookOpen className="size-4" aria-hidden="true"/>{es?'GUÍA PARA PRINCIPIANTES':'BEGINNER GUIDE'}</p>
    <h1 className="font-display mt-4 text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">{es?'Cómo comprar USDT y pagar tu licencia BULLION':'How to buy USDT and pay for your BULLION license'}</h1>
    <p className="mt-4 text-base leading-relaxed text-muted-foreground">{es?'No importa si nunca usaste criptomonedas. Seguí estos pasos para entender el proceso y pedinos ayuda por WhatsApp o Telegram cuando lo necesites.':'Never used crypto before? Follow these steps and contact our team through WhatsApp or Telegram at any time.'}</p>
   </header>
   <div className="mt-7"><CryptoPaymentHelp location="crypto-guide-intro" /></div>
   <div className="mt-8 grid gap-3 sm:grid-cols-3">
     {[
       {n:'01',label:es?'Elegí la licencia':'Choose license'},
       {n:'02',label:es?'Conseguí USDT':'Get USDT'},
       {n:'03',label:es?'Pagá por BEP20':'Pay on BEP20'},
     ].map(s=><div key={s.n} className="rounded-xl border border-gold/20 bg-gold/[0.05] p-4"><span className="font-mono text-xs font-bold text-gold">{s.n}</span><p className="mt-1 font-semibold text-foreground">{s.label}</p></div>)}
   </div>
   <ol className="mt-9 space-y-4">
     {steps.map((step,i)=><li key={step.title} className="flex gap-4 rounded-2xl border border-white/10 bg-surface/50 p-5 sm:p-6">
       <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/[0.08] font-mono text-xs font-semibold text-gold">{String(i+1).padStart(2,'0')}</span>
       <div><h2 className="font-display text-lg font-semibold text-foreground">{step.title}</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p></div>
     </li>)}
   </ol>
   <section className="mt-9 rounded-2xl border border-gold/25 bg-gold/[0.055] p-5 sm:p-7">
     <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-foreground"><ShieldCheck className="size-5 text-gold" aria-hidden="true"/>{es?'Comprobaciones antes de enviar':'Checks before sending'}</h2>
     <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
       {(es?[
         'Token: USDT compatible con BNB Smart Chain (BEP20), no BNB ni otra criptomoneda.',
         'Red: BEP20 / BNB Smart Chain, no ERC20 ni TRC20.',
         'Dirección: copiá únicamente la que aparece en tu orden activa de BULLION.',
         'Importe: enviá la cantidad exacta de USDT indicada, después de comisiones.',
         'Plazo: revisá que la orden siga vigente antes de transferir.',
         'Seguridad: nadie de BULLION debe pedirte tu frase semilla, contraseña, clave privada ni acceso remoto a tu billetera.',
       ]:[
         'Token: USDT on BNB Smart Chain (BEP20), not BNB or another cryptocurrency.',
         'Network: BEP20 / BNB Smart Chain, not ERC20 or TRC20.',
         'Address: use only the address shown in your active BULLION order.',
         'Amount: make sure the exact displayed USDT amount arrives after fees.',
         'Expiry: verify that your order is still active before transferring.',
         'Security: never share your recovery phrase, password, private keys or remote wallet access.',
       ]).map(item=><li key={item} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true"/>{item}</li>)}
     </ul>
   </section>
   <section className="mt-9 rounded-2xl border border-white/10 p-5 sm:p-7">
     <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-foreground"><CircleHelp className="size-5 text-gold" aria-hidden="true"/>{es?'Preguntas frecuentes':'Frequently asked questions'}</h2>
     <div className="mt-4 space-y-3">
      {(es?[
        ['¿Puedo comprar desde cualquier país?','El proceso es el mismo, pero no todos los exchanges admiten los mismos países, monedas, redes o métodos de pago. Elegí un proveedor autorizado y disponible en tu jurisdicción.'],
        ['¿Puedo pagar con BTC, ETH o BNB?','Esta orden se paga exclusivamente en USDT por BEP20. Aunque tu licencia sea de Bitcoin o Ethereum, eso no cambia la moneda de pago.'],
        ['¿Necesito comprar exactamente USD 49 de USDT?','No necesariamente: BULLION muestra un importe exacto en USDT que puede incorporar una referencia de identificación. Además, tu proveedor puede aplicar comisiones. Seguí siempre el monto final de la orden.'],
        ['¿Puedo pagar desde un exchange?','Sí, siempre que permita retiros de USDT por BEP20 y puedas enviar la cantidad exacta a la dirección indicada.'],
        ['¿Qué hago si elegí la red equivocada o la orden venció?','No envíes otro pago. Conservá el hash o comprobante de transferencia y escribí al soporte oficial para revisar el caso.'],
       ]:[
        ['Can I buy from any country?','The overall process is similar, but providers differ by country, accepted payments and networks. Use a service available and permitted in your jurisdiction.'],
        ['Can I pay with BTC, ETH or BNB?','No. The checkout accepts USDT on BEP20, regardless of which Network license you selected.'],
        ['Is the amount exactly $49 in USDT?','Not always. Your order may include a small identifying adjustment and your provider may charge a withdrawal fee. Follow the exact order amount.'],
        ['Can I pay directly from an exchange?','Yes, if it supports USDT BEP20 withdrawals and the exact recipient amount.'],
        ['What if I used the wrong network or the order expired?','Do not send another payment. Keep the transaction hash or receipt and contact official support.'],
       ]).map(([q,a])=><details key={q} className="group rounded-xl border border-white/10 p-4"><summary className="cursor-pointer text-sm font-semibold text-foreground">{q}</summary><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p></details>)}
     </div>
   </section>
   <div className="mt-8"><CryptoPaymentHelp location="crypto-guide-end" /></div>
   <Link href="/plans#configurator" className="btn-gold mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold">{es?'Elegir mi licencia':'Choose my license'}<ArrowRight className="size-4" aria-hidden="true"/></Link>
  </div>
 )
}
