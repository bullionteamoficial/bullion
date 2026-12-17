'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight, ShieldCheck, Wallet } from 'lucide-react'
import { CryptoPaymentHelp } from '@/components/crypto-payment-help'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'

const steps = {
  es: [
    ['Elegí tu licencia', 'Entrá al Dashboard con tu correo confirmado. Elegí las Networks y los Powers que querés comprar y revisá el total en USD. La Network de tu licencia y la red de pago se eligen por separado.'],
    ['Elegí la moneda de pago', 'En NOWPayments seleccioná BTC, ETH o USDT y la red que muestra tu orden. Verificá que tu billetera permita enviar por esa misma red.'],
    ['Generá una sola orden', 'Revisá la selección y aceptá las condiciones de la licencia. Tocá “Generar orden de pago”. Usá el importe en cripto que figura en esa orden mientras la cotización esté vigente.'],
    ['Copiá los datos de la orden', 'Copiá la dirección completa y el importe exacto. Si aparece una etiqueta o memo, copialo también. No reutilices direcciones de compras anteriores.'],
    ['Verificá antes de enviar', 'Revisá la moneda, la red, la dirección y el monto neto que llegará después de la comisión de retiro. Si la cotización venció, actualizá el estado antes de enviar.'],
    ['Consultá el estado', 'Volvé a BULLION y tocá “Actualizar estado”. Cuando se confirme el importe completo se activará la compra. Si ya enviaste fondos y ves un pago parcial, vencido o en revisión, no vuelvas a pagar. Consultá a soporte con el identificador de tu transacción.'],
  ],
  en: [
    ['Choose your license', 'Sign in to your Dashboard with a confirmed email. Choose your Networks and Powers and review the USD total. Your license Network and your payment network are separate choices.'],
    ['Select a payment currency', 'In NOWPayments, choose BTC, ETH or USDT and the network shown in your order. Check that your wallet supports the same network.'],
    ['Create one order', 'Review your selection, accept the license terms and select “Create payment order”. Use the crypto amount on this order while the quote is valid.'],
    ['Copy your order details', 'Copy the full address and the exact amount. Include the memo or tag if shown. Never reuse an address from a previous purchase.'],
    ['Check before sending', 'Check the currency, network, address and net amount after withdrawal fees. If the quote has expired, refresh the status before sending.'],
    ['Check payment status', 'Return to BULLION and select “Refresh status”. The purchase activates once the full amount is confirmed. If you already sent funds and the order is partial, expired or under review, do not pay again. Contact support with the transaction ID.'],
  ],
}

export function CryptoPaymentGuide() {
  const { lang } = useLanguage()
  const es = lang === 'es'
  return (
    <div className="relative isolate overflow-hidden pb-24 pt-28 sm:pt-32">
      <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem]" />
      <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] opacity-70" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-10 -z-10 size-[24rem] rounded-full border border-gold/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-4 top-24 -z-10 size-[18rem] rounded-full border border-dashed border-gold/15 [animation:pub-orbit-spin_70s_linear_infinite]" />
      <span
        aria-hidden="true"
        className="watermark-word pointer-events-none absolute -bottom-2 right-0 -z-10 hidden text-[9rem] opacity-60 lg:block"
      >
        NOWPayments
      </span>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div>
          <Link href="/plans#configurator" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gold transition-colors hover:text-gold-light">
            <ArrowLeft className="size-4" aria-hidden="true" />
            {es ? 'Volver a las licencias' : 'Back to licenses'}
          </Link>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start lg:gap-14">
          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-7 bg-gradient-to-r from-gold/0 to-gold/80" />
              NOWPayments
            </p>
            <h1 className="font-display mt-4 text-balance text-[2.35rem] font-extrabold leading-[1.04] tracking-[-0.04em] sm:text-5xl lg:text-[3.3rem]">
              {es ? 'Cómo pagar con NOWPayments' : 'How to pay with NOWPayments'}
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              {es ? 'Comprá tu licencia de software o agregá una mejora desde el Dashboard.' : 'Buy a software license or add an upgrade from your Dashboard.'}
            </p>

            <div className="mt-7 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-3 py-2 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-muted-foreground">
              <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-gold">BTC</span>
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">ETH</span>
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">USDT</span>
              <span className="ml-1 text-[0.62rem] tracking-[0.12em] text-muted-foreground/80">{es ? 'Elegí moneda y red en tu orden' : 'Choose coin and network in your order'}</span>
            </div>

            <ol className="relative mt-10 space-y-4">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-10 left-[2.5rem] top-10 hidden w-px bg-gradient-to-b from-gold/45 via-gold/20 to-transparent sm:block"
              />
              {steps[lang].map(([title, body], i) => (
                <li key={title} className="relative">
                  <Reveal delay={i * 45}>
                    <div
                      data-spotlight
                      className="card-premium group relative flex gap-4 overflow-hidden rounded-3xl border-white/[0.08] p-5 sm:gap-5 sm:p-6"
                    >
                      <span
                        aria-hidden="true"
                        className="step-node relative z-10 grid size-11 shrink-0 place-items-center rounded-2xl border border-gold/35 bg-[linear-gradient(145deg,rgba(214,175,98,0.18),rgba(214,175,98,0.04))] font-mono text-sm font-semibold text-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_24px_-8px_rgba(214,175,98,0.5)]"
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-gold-light sm:text-xl">{title}</h2>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">{body}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>

            <details className="faq-list surface-panel group my-6 overflow-hidden rounded-3xl p-5 sm:p-6">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-foreground transition-colors hover:text-gold-light [&::-webkit-details-marker]:hidden">
                {es ? '¿Nunca compraste criptomonedas?' : 'New to crypto?'}
                <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold transition-transform duration-200 group-open:rotate-45">+</span>
              </summary>
              <div className="mt-4 border-t border-white/[0.07] pt-5">
                <h3 className="font-display font-bold tracking-tight text-foreground">{es ? 'Desde un exchange' : 'From an exchange'}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">{es ? 'Buscá un servicio disponible en tu país que permita retirar la moneda en la red elegida. Revisá sus mínimos, tarifas y plazos antes de crear una orden.' : 'Choose a service in your country that supports withdrawals on the selected network. Check its limits, fees and timing before creating an order.'}</p>
                <a href="https://www.youtube.com/watch?v=aFUTHk4621c" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-gold transition-colors hover:text-gold-light">{es ? 'Video opcional para comprar USDT' : 'Optional video about buying USDT (Spanish)'}<ArrowRight className="size-3.5" aria-hidden="true" /></a>
                <h3 className="font-display mt-6 font-bold tracking-tight text-foreground">{es ? 'Desde tu billetera' : 'From your own wallet'}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">{es ? 'Revisá el saldo y la comisión de red en tu billetera. Si hay una advertencia de riesgo, detené el envío y consultá a soporte.' : 'Check your balance and network fee in your wallet. If you see a risk warning, stop and contact support.'}</p>
              </div>
            </details>

            <p className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300/25 bg-amber-300/[0.055] p-4 text-sm leading-relaxed text-amber-100 sm:p-5">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-amber-200" aria-hidden="true" />
              {es ? 'Nunca compartas tu frase semilla ni tus claves privadas. Usá solo la dirección que muestra tu orden activa.' : 'Never share your seed phrase or private keys. Only use the address shown in your active order.'}
            </p>
          </div>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-24">
            <div className="surface-panel relative overflow-hidden rounded-3xl p-5">
              <span className="icon-tile size-10">
                <Wallet className="size-4" aria-hidden="true" />
              </span>
              <p className="font-display mt-4 text-base font-bold text-foreground">
                {es ? 'Antes de enviar' : 'Before you send'}
              </p>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-muted-foreground">
                {[
                  es ? 'Moneda y red coinciden con tu orden.' : 'Coin and network match your order.',
                  es ? 'El importe es exacto y la cotización sigue vigente.' : 'The amount is exact and the quote is still valid.',
                  es ? 'La dirección se copió completa, con memo si corresponde.' : 'The full address is copied, including the memo if shown.',
                ].map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rotate-45 bg-gold/75" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <CryptoPaymentHelp location="crypto-guide-end" />

            <Link href="/dashboard" className="btn-gold group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold">
              {es ? 'Ir al Dashboard' : 'Go to Dashboard'}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  )
}
