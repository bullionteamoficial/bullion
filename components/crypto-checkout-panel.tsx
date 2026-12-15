'use client'

import { useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useSelection, quoteSelection } from '@/lib/selection'
import { NETWORK_OPTIONS } from '@/lib/control-center-shared'
import { useLanguage } from '@/components/language-provider'
import { CryptoPaymentHelp } from '@/components/crypto-payment-help'
import { NowPaymentsCheckout } from '@/components/nowpayments-checkout'

export function CryptoCheckoutPanel({welcomeAllowed}:{welcomeAllowed:boolean|null}) {
  const router = useRouter()
  const refresh = useCallback(() => router.refresh(), [router])
  const {lang} = useLanguage()
  const es = lang === 'es'
  const {selection} = useSelection()
  const q = quoteSelection(selection, welcomeAllowed === true)
  const networks = selection.networks.includes('MULTI')
    ? [...NETWORK_OPTIONS] : selection.networks.filter(n => n !== 'MULTI')
  const powers = selection.powers.map(p => Number(p.replace('x','')))
  const ready = networks.length > 0 && !q.pending && welcomeAllowed !== null
  return (
    <section aria-label={es ? 'Pago de licencia' : 'License payment'} className="min-w-0 rounded-3xl border border-gold/25 bg-gradient-to-br from-[#191813] to-[#0b0b0d] p-4 sm:p-6">
      <NowPaymentsCheckout purchase={{networks,powers}} purpose="license" ready={ready}
        price={q.firstMonth} renewal={q.renewal} onActivated={refresh}
        unavailableReason={welcomeAllowed === null
          ? (es ? 'No pudimos verificar el precio. Recargá la página antes de pagar.' : 'Price unavailable. Reload the page before paying.')
          : !networks.length ? (es ? 'Elegí una Network arriba para continuar.' : 'Choose a Network above to continue.')
          : (es ? 'Pedí una cotización a soporte para esta configuración.' : 'Ask support for a quote for this configuration.')} />
      <div className="mt-4 border-t border-white/10 pt-2 text-xs font-medium"><CryptoPaymentHelp location="checkout" guideOnly /></div>
    </section>
  )
}

