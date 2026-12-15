'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import { CryptoPaymentHelp } from '@/components/crypto-payment-help'
import { useLanguage } from '@/components/language-provider'

const steps = {
  es: [
    ['Elegí tu licencia', 'Entrá al Dashboard con tu correo confirmado. Elegí las Networks y los Powers que querés comprar y revisá el total en USD. La Network de tu licencia y la red de pago se eligen por separado.'],
    ['Elegí la moneda de pago', 'En NOWPayments seleccioná BTC por Bitcoin, ETH por Ethereum o USDT por BNB Smart Chain (BEP20), TRON (TRC20) o Ethereum (ERC20). Verificá que tu billetera permita enviar por esa misma red.'],
    ['Generá una sola orden', 'Revisá la selección y aceptá las condiciones de la licencia. Tocá “Generar orden de pago”. Usá el importe en cripto que figura en esa orden mientras la cotización esté vigente.'],
    ['Copiá los datos de la orden', 'Copiá la dirección completa y el importe exacto. Si aparece una etiqueta o memo, copialo también. No reutilices direcciones de compras anteriores.'],
    ['Verificá antes de enviar', 'Revisá la moneda, la red, la dirección y el monto neto que llegará después de la comisión de retiro. Si la cotización venció, actualizá el estado antes de enviar.'],
    ['Consultá el estado', 'Volvé a BULLION y tocá “Actualizar estado”. Cuando se confirme el importe completo se activará la compra. Si ya enviaste fondos y ves un pago parcial, vencido o en revisión, no vuelvas a pagar. Consultá a soporte con el identificador de tu transacción.'],
  ],
  en: [
    ['Choose your license', 'Sign in to your Dashboard with a confirmed email. Choose your Networks and Powers and review the USD total. Your license Network and your payment network are separate choices.'],
    ['Select a payment currency', 'In NOWPayments, choose BTC on Bitcoin, ETH on Ethereum or USDT on BNB Smart Chain (BEP20), TRON (TRC20) or Ethereum (ERC20). Check that your wallet supports the same network.'],
    ['Create one order', 'Review your selection, accept the license terms and select “Create payment order”. Use the crypto amount on this order while the quote is valid.'],
    ['Copy your order details', 'Copy the full address and the exact amount. Include the memo or tag if shown. Never reuse an address from a previous purchase.'],
    ['Check before sending', 'Check the currency, network, address and net amount after withdrawal fees. If the quote has expired, refresh the status before sending.'],
    ['Check payment status', 'Return to BULLION and select “Refresh status”. The purchase activates once the full amount is confirmed. If you already sent funds and the order is partial, expired or under review, do not pay again. Contact support with the transaction ID.'],
  ],
}

export function CryptoPaymentGuide() {
  const {lang}=useLanguage()
  const es=lang==='es'
  return <div className="mx-auto max-w-3xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
    <Link href="/plans#configurator" className="inline-flex items-center gap-2 text-sm text-gold"><ArrowLeft className="size-4"/>{es?'Volver a las licencias':'Back to licenses'}</Link>
    <h1 className="mt-6 font-display text-3xl font-bold sm:text-5xl">{es?'Cómo pagar con NOWPayments':'How to pay with NOWPayments'}</h1>
    <p className="mt-4 leading-relaxed text-muted-foreground">{es?'Comprá tu licencia de software o agregá una mejora desde el Dashboard.':'Buy a software license or add an upgrade from your Dashboard.'}</p>
    <ol className="mt-8 space-y-4">
      {steps[lang].map(([title,body],i)=><li key={title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5">
        <span className="font-mono text-gold">0{i+1}</span>
        <div><h2 className="font-display text-lg font-semibold">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p></div>
      </li>)}
    </ol>
    <details className="my-6 rounded-2xl border border-white/15 p-5">
      <summary className="cursor-pointer font-semibold">{es?'¿Nunca compraste criptomonedas?':'New to crypto?'}</summary>
      <h3 className="mt-4 font-semibold">{es?'Desde un exchange':'From an exchange'}</h3>
      <p className="mt-2 text-sm leading-relaxed">{es?'Buscá un servicio disponible en tu país que permita retirar la moneda en la red elegida. Revisá sus mínimos, tarifas y plazos antes de crear una orden.':'Choose a service in your country that supports withdrawals on the selected network. Check its limits, fees and timing before creating an order.'}</p>
      <a href="https://www.youtube.com/watch?v=aFUTHk4621c" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-gold">{es?'Video opcional para comprar USDT':'Optional video about buying USDT (Spanish)'}</a>
      <h3 className="mt-4 font-semibold">{es?'Desde tu billetera':'From your own wallet'}</h3>
      <p className="mt-2 text-sm leading-relaxed">{es?'Revisá el saldo y la comisión de red en tu billetera. Si hay una advertencia de riesgo, detené el envío y consultá a soporte.':'Check your balance and network fee in your wallet. If you see a risk warning, stop and contact support.'}</p>
    </details>
    <p className="mb-6 flex items-start gap-3 text-sm text-amber-200"><ShieldCheck className="size-5 shrink-0"/>{es?'Nunca compartas tu frase semilla ni tus claves privadas. Usá solo la dirección que muestra tu orden activa.':'Never share your seed phrase or private keys. Only use the address shown in your active order.'}</p>
    <CryptoPaymentHelp location="crypto-guide-end"/>
    <Link href="/dashboard" className="btn-gold mt-6 inline-flex min-h-12 items-center gap-2 rounded-full px-7 text-sm font-semibold">{es?'Ir al Dashboard':'Go to Dashboard'}<ArrowRight className="size-4"/></Link>
  </div>
}
