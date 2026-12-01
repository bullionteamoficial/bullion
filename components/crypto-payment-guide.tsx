'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, CircleHelp, ShieldCheck } from 'lucide-react'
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
  {title:'Esperá la confirmación y activación',body:'Regresá a tu orden de BULLION y usá “Actualizar estado” si lo necesitás. La blockchain puede tardar en confirmar la transferencia. No repitas el pago porque el estado tarde en cambiar. Cuando la operación se verifica válidamente, el acceso disponible se activa automáticamente.'}
 ],
 en: [
  {title:'Set up your BULLION account',body:'Choose your Network and register. Before sending funds, create an order in your dashboard. Only that order provides the official recipient address, network and exact payment amount.'},
  {title:'Choose a crypto service available in your country',body:'Use an exchange or wallet that supports buying or receiving USDT and withdrawing USDT on BNB Smart Chain (BEP20). Supported countries, payment methods and identity checks vary. Check the provider’s terms and fees.'},
  {title:'Get USDT',body:'Select USDT (Tether), check exchange rates and fees, and buy or receive enough for the order plus any withdrawal charges. Exchanges may handle network fees; a self-custody wallet may need BNB for gas.'},
  {title:'Create your BULLION payment order',body:'Return to your dashboard and select “Create payment order”. Copy both the exact USDT amount and the address shown. A small identifying adjustment may be included; do not round the amount or replace it with the base USD price.'},
  {title:'Select the correct network and send',body:'In your provider, select send or withdraw USDT, paste the address assigned to your order and select BNB Smart Chain (BEP20). Confirm the token and network. Do not send via ERC20, TRC20 or another network.'},
  {title:'Check the exact received amount',body:'If a withdrawal fee is deducted from the sent amount, adjust what you send so the recipient receives exactly the amount specified by BULLION. Check the full address, network and final amount before confirming.'},
  {title:'Wait for confirmation and activation',body:'Return to BULLION and refresh your order status if needed. Blockchain confirmations may take time. Do not pay twice just because the status takes time to update. Eligible access activates automatically after valid payment verification.'},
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
    <h1 className="font-display mt-4 text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">{es?'Pagá tu licencia con USDT en 3 pasos':'Pay for your license with USDT in 3 steps'}</h1>
    <p className="mt-4 text-base leading-relaxed text-muted-foreground">{es?'¿Nunca usaste cripto? Empezá mirando el video. Si necesitás ayuda, te acompañamos por WhatsApp o Telegram.':'New to crypto? Start with the video. Our team can help over WhatsApp or Telegram.'}</p>
   </header>
   <div className="mt-7"><CryptoPaymentHelp location="crypto-guide-intro" /></div>
   <div className="mt-8 grid gap-3 sm:grid-cols-3">
     {[
       {n:'01',label:es?'Creá tu orden':'Create order'},
       {n:'02',label:es?'Conseguí USDT':'Get USDT'},
       {n:'03',label:es?'Pagá por BEP20':'Pay on BEP20'},
     ].map(s=><div key={s.n} className="rounded-xl border border-gold/20 bg-gold/[0.05] p-4"><span className="font-mono text-xs font-bold text-gold">{s.n}</span><p className="mt-1 font-semibold text-foreground">{s.label}</p></div>)}
   </div>
   <section className="mt-8 overflow-hidden rounded-2xl border border-gold/25 bg-[linear-gradient(130deg,rgba(214,175,98,0.10),rgba(255,255,255,0.01))] p-4 sm:p-6">
     <p className="font-mono text-xs uppercase tracking-[0.15em] text-gold">{es ? 'VIDEO PARA PRINCIPIANTES' : 'BEGINNER VIDEO'}</p>
     <h2 className="font-display mt-2 text-xl font-semibold text-foreground">{es ? 'Primero mirá cómo se compra USDT' : 'First, see how to buy USDT'}</h2>
     <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{es ? 'Un tutorial en español de YouTube. Muestra una opción de compra en Binance; los pasos y métodos pueden variar según tu país. Después seguí los pasos de BULLION para enviar por la red correcta.' : 'An external Spanish-language YouTube tutorial showing one way to buy USDT on Binance. Steps and available methods vary by country. Follow BULLION’s instructions for the correct payment network.'}</p>
     <details className="mt-4 rounded-xl border border-gold/25 bg-black/30 p-3 sm:p-4">
       <summary className="flex min-h-12 cursor-pointer items-center gap-3 text-sm font-semibold text-gold"><span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-lg">▶</span>{es ? 'Ver tutorial: comprar USDT desde cero' : 'Watch tutorial: buying USDT from scratch'}</summary>
       <div className="mt-4 aspect-video overflow-hidden rounded-xl border border-white/10 bg-black">
         <iframe className="h-full w-full" src="https://www.youtube-nocookie.com/embed/aFUTHk4621c?rel=0" title="Cómo comprar USDT en Binance: tutorial para principiantes" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
       </div>
       <a href="https://www.youtube.com/watch?v=aFUTHk4621c" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs font-medium text-gold hover:underline">{es ? 'Abrir video en YouTube' : 'Open video on YouTube'}</a>
     </details>
     <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
       <a href="https://www.youtube.com/watch?v=C4ImY4BG420" target="_blank" rel="noopener noreferrer" className="text-gold underline-offset-4 hover:underline">{es ? 'Ver también: cómo enviar USDT' : 'Also watch: how to send USDT (Spanish)'}</a>
       <span className="text-muted-foreground">{es ? 'Al pagar BULLION, la red y el importe exactos son los de tu orden, no los del video.' : 'Always follow your BULLION order’s exact network and amount, not the video examples.'}</span>
     </div>
   </section>
   <section id="pago-trc20" className="mt-7 scroll-mt-28 rounded-2xl border border-gold/20 bg-gold/[0.035] p-4 sm:p-6">
     <h2 className="font-display text-lg font-semibold text-foreground">{es?'¿Tu orden dice USDT · TRC20?':'Does your order say USDT · TRC20?'}</h2>
     <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{es?'En ese caso, usá únicamente la red TRON (TRC20), no BEP20. El importe exacto y la dirección que empieza por T se muestran dentro de tu orden.':'In that case, use the TRON (TRC20) network only, not BEP20. Your order shows the exact amount and recipient address beginning with T.'}</p>
     <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-muted-foreground">
       {(es?[
         'Comprá o conseguí USDT en un exchange o billetera que permita enviar por TRON/TRC20.',
         'En la pantalla de retirar USDT, elegí TRON (TRC20), copiá la dirección T... de BULLION y comprobá el importe neto después de comisiones.',
         'Confirmá el envío y regresá a tu orden; no reenvíes si tarda en llegar. Si tu billetera propia pide TRX para comisiones, asegurate de tener suficiente.',
       ]:[
         'Get USDT through a wallet or exchange that supports TRON/TRC20 withdrawals.',
         'Select TRON (TRC20), copy your BULLION order address beginning with T and confirm the net amount after fees.',
         'Send once and return to your order; do not send twice if confirmation takes time. Self-custody wallets may require TRX for network fees.',
       ]).map(x=><li key={x}>{x}</li>)}
     </ol>
   </section>
   <details className="mt-8 rounded-2xl border border-white/10 bg-white/[0.015] p-4 sm:p-6">
     <summary className="cursor-pointer text-base font-semibold text-foreground">{es ? '¿Necesitás más detalles? Abrí la guía completa' : 'Need more detail? Open the complete guide'}</summary>
     <div className="mt-5 space-y-4">
   <ol className="mt-9 space-y-4">
     {steps.map((step,i)=><li key={step.title} className="flex gap-4 rounded-2xl border border-white/10 bg-surface/50 p-5 sm:p-6">
       <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/[0.08] font-mono text-xs font-semibold text-gold">{String(i+1).padStart(2,'0')}</span>
       <div><h2 className="font-display text-lg font-semibold text-foreground">{step.title}</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p></div>
     </li>)}
   </ol>
   <section className="mt-9 rounded-2xl border border-white/10 bg-surface/40 p-5 sm:p-7" aria-labelledby="guide-first-time-title">
     <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-gold">{es ? 'ANTES DE EMPEZAR' : 'BEFORE YOU START'}</p>
     <h2 id="guide-first-time-title" className="font-display mt-2 text-xl font-bold text-foreground">{es ? 'Nunca compraste criptomonedas: empezá acá' : 'Never bought crypto? Start here'}</h2>
     <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{es ? 'USDT es una criptomoneda cuyo valor busca mantenerse próximo al dólar. Un exchange es una plataforma donde podés comprarla y enviarla; una billetera es una aplicación para guardar y transferir cripto. Para BULLION, lo importante es que el proveedor admita USDT en la red correcta. No todos los proveedores aceptan todos los países ni las mismas redes.' : 'USDT is a cryptocurrency designed to track the US dollar. An exchange lets you buy and send it; a wallet lets you hold and transfer it. For BULLION, your provider must support USDT on the correct network. Country and network availability differ by provider.'}</p>
     <div className="mt-5 grid gap-4 sm:grid-cols-2">
       <div className="rounded-xl border border-gold/20 bg-gold/[0.045] p-4">
         <h3 className="text-sm font-semibold text-foreground">{es ? 'Opción A · Comprar y enviar desde un exchange' : 'Option A · Buy and send from an exchange'}</h3>
         <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-muted-foreground">
           {(es ? [
             'Elegí un exchange legalmente disponible en tu país que ofrezca compra de USDT y retiro por BEP20.',
             'Abrí tu cuenta con tus datos. Si pide verificar identidad, seguí el procedimiento dentro de su aplicación oficial.',
             'Buscá «Comprar» o «Depositar dinero». Elegí el método disponible: transferencia, tarjeta u otra opción admitida en tu país.',
             'Comprá USDT suficiente para la orden de BULLION y las comisiones del proveedor.',
             'Buscá «Retirar» o «Enviar» → USDT → BNB Smart Chain (BEP20). Copiá la dirección y el importe exactos de la orden BULLION.',
             'Revisá el importe neto recibido, dirección y red antes de confirmar.',
           ] : [
             'Choose a legally available exchange that supports buying USDT and withdrawing on BEP20.',
             'Create an account using the official app and complete any required identity verification.',
             'Find Buy or Add funds, and choose an available local payment method.',
             'Get enough USDT for your BULLION order and the provider’s fees.',
             'Choose Withdraw or Send → USDT → BNB Smart Chain (BEP20). Enter the exact address and amount from BULLION.',
             'Verify the net recipient amount, address and network before confirming.',
           ]).map(x=><li key={x}>{x}</li>)}
         </ol>
       </div>
       <div className="rounded-xl border border-white/10 bg-black/20 p-4">
         <h3 className="text-sm font-semibold text-foreground">{es ? 'Opción B · Ya tenés USDT en tu billetera' : 'Option B · Already hold USDT in a wallet'}</h3>
         <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-muted-foreground">
           {(es ? [
             'Abrí la billetera donde está tu USDT y confirmá la red en la que lo tenés.',
             'Si no está en BEP20, no lo envíes todavía: necesitarás un método compatible de transferencia o conversión.',
             'Para enviar desde una billetera propia sobre BNB Smart Chain, puede hacer falta un poco de BNB para las comisiones de red.',
             'Entrá a BULLION y generá una orden vigente antes de pagar.',
             'Elegí USDT sobre BNB Smart Chain, pegá la dirección de esa orden y cargá el importe exacto.',
             'Confirmá la transacción y volvé a BULLION para seguir su estado.',
           ] : [
             'Open your wallet and confirm which network holds your USDT.',
             'If your funds are on another network, do not send yet; a compatible transfer or conversion path is needed.',
             'Self-custody wallets on BNB Smart Chain may require some BNB for network fees.',
             'Create an active order in BULLION before paying.',
             'Choose USDT on BNB Smart Chain, paste the order address and enter the exact amount.',
             'Confirm the transfer and return to BULLION to check its status.',
           ]).map(x=><li key={x}>{x}</li>)}
         </ol>
       </div>
     </div>
     <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{es ? '¿No encontrás la opción BEP20 o el monto neto no coincide? No transfieras todavía: usá el enlace de asistencia al final de esta guía.' : 'Can’t find BEP20 or the net amount does not match? Don’t send yet; use the support links at the end of this guide.'}</p>
   </section>
   <section className="mt-7 rounded-2xl border border-white/10 p-5 sm:p-7">
     <h2 className="font-display text-xl font-semibold text-foreground">{es ? 'Cómo leer tu orden de BULLION' : 'How to read your BULLION payment order'}</h2>
     <dl className="mt-4 grid gap-3 sm:grid-cols-2">
       {(es ? [
         ['Precio de la licencia', 'Precio comercial mostrado en USD. No es necesariamente el número exacto de tokens que tenés que transferir.'],
         ['Importe exacto a recibir', 'Es la cantidad de USDT que BULLION debe recibir. Puede incluir un identificador adicional. No lo redondees.'],
         ['Dirección de pago', 'Es el destino asignado a esa orden. Siempre copiala de BULLION, nunca de una captura vieja.'],
         ['Red de pago', 'Es la blockchain por la que viaja el USDT. Elegí BEP20 / BNB Smart Chain mientras sea la red de tu orden.'],
         ['Comisión de retiro', 'Algunos exchanges descuentan una comisión. Verificá el monto que efectivamente recibirá BULLION.'],
         ['Estado y vencimiento', 'La orden tiene un plazo de validez. Después de enviar, aguardá las confirmaciones y no pagues dos veces.'],
       ] : [
         ['License price', 'The commercial USD price, not necessarily the exact token amount to transfer.'],
         ['Exact amount to receive', 'The USDT amount BULLION must receive. It may include an identifier; do not round it.'],
         ['Payment address', 'The destination assigned to your order. Copy it from the live order, not an old screenshot.'],
         ['Payment network', 'The blockchain carrying your USDT. Use BEP20 / BNB Smart Chain while that is your order network.'],
         ['Withdrawal fee', 'Some exchanges deduct fees. Verify the amount BULLION will actually receive.'],
         ['Status and expiry', 'Orders have a time limit. After sending, wait for confirmations; do not pay twice.'],
       ]).map(([k,v])=><div key={k} className="rounded-xl border border-white/10 bg-white/[0.02] p-4"><dt className="text-sm font-semibold text-gold">{k}</dt><dd className="mt-1 text-xs leading-relaxed text-muted-foreground">{v}</dd></div>)}
     </dl>
   </section>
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
     </div>
   </details>
   <div className="mt-8"><CryptoPaymentHelp location="crypto-guide-end" /></div>
   <Link href="/plans#configurator" className="btn-gold mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold">{es?'Elegir mi licencia':'Choose my license'}<ArrowRight className="size-4" aria-hidden="true"/></Link>
  </div>
 )
}
