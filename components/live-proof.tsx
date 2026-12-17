'use client'

import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowRight, Clock3, CreditCard, Users } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Container } from '@/components/section-heading'

// Edit these arrays to update the live proof without changing the layout.
const COUNTER_RANGES = { miningNow: [1200, 1900], soldToday: [40, 120] } as const
const RECENT_WITHDRAWALS = [
  { alias: 'cripto_pedro', flag: '🇦🇷', amount: 42.8, country: 'AR' },
  { alias: 'mariaM', flag: '🇪🇸', amount: 18.4, country: 'ES' },
  { alias: 'btc_lucas', flag: '🇲🇽', amount: 76.2, country: 'MX' },
  { alias: 'nodo_ana', flag: '🇨🇴', amount: 12.9, country: 'CO' },
  { alias: 'hash_oliver', flag: '🇬🇧', amount: 58.6, country: 'GB' },
  { alias: 'sol_valen', flag: '🇨🇱', amount: 23.7, country: 'CL' },
  { alias: 'minero_zoe', flag: '🇵🇪', amount: 31.5, country: 'PE' },
  { alias: 'eth_diego', flag: '🇺🇾', amount: 87.1, country: 'UY' },
] as const
const PANEL_MARKERS = [
  ['01', 'Potencia y red', '17 dic 2026'],
  ['02', 'Pagos y retiros', '16 dic 2026'],
  ['03', 'Actividad en vivo', '15 dic 2026'],
] as const

function randomBetween(min: number, max: number) {
  return Math.floor(min + Math.random() * (max - min + 1))
}

function formatCountdown(total: number) {
  const hours = Math.floor(total / 3600).toString().padStart(2, '0')
  const minutes = Math.floor((total % 3600) / 60).toString().padStart(2, '0')
  const seconds = (total % 60).toString().padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

export function LiveProof() {
  const { lang } = useLanguage()
  const es = lang === 'es'
  const [miningNow, setMiningNow] = useState(1548)
  const [soldToday, setSoldToday] = useState(78)
  const [countdown, setCountdown] = useState(2 * 3600 + 14 * 60 + 33)
  const [withdrawalOffset, setWithdrawalOffset] = useState(0)
  const [panel, setPanel] = useState(0)

  useEffect(() => {
    const counters = window.setInterval(() => {
      setMiningNow(randomBetween(...COUNTER_RANGES.miningNow))
      setSoldToday(randomBetween(...COUNTER_RANGES.soldToday))
    }, 5000)
    const withdrawals = window.setInterval(() => setWithdrawalOffset((value) => (value + 1) % RECENT_WITHDRAWALS.length), 7000)
    const clock = window.setInterval(() => setCountdown((value) => (value <= 0 ? 2 * 3600 + 14 * 60 + 33 : value - 1)), 1000)
    const carousel = window.setInterval(() => setPanel((value) => (value + 1) % PANEL_MARKERS.length), 5000)
    return () => {
      window.clearInterval(counters)
      window.clearInterval(withdrawals)
      window.clearInterval(clock)
      window.clearInterval(carousel)
    }
  }, [])

  const visibleWithdrawals = useMemo(
    () => Array.from({ length: RECENT_WITHDRAWALS.length }, (_, index) => RECENT_WITHDRAWALS[(index + withdrawalOffset) % RECENT_WITHDRAWALS.length]),
    [withdrawalOffset],
  )
  const activePanel = PANEL_MARKERS[panel]
  const panelTitle = es
    ? activePanel[1]
    : ['Power and network', 'Payments and withdrawals', 'Live activity'][panel]

  return (
    <section className="section-rule relative overflow-hidden bg-surface/35 py-10 sm:py-14" aria-label={es ? 'Actividad reciente y oferta' : 'Recent activity and offer'}>
      <Container>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="gold-rim rounded-2xl bg-black/25 p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><Users className="size-4 text-gold" />{es ? 'Usuarios minando ahora' : 'Users mining now'}</div>
            <strong className="mt-2 block font-display text-3xl font-extrabold tabular-nums text-foreground">{miningNow.toLocaleString(es ? 'es-ES' : 'en-US')}</strong>
          </div>
          <div className="surface-panel rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><Activity className="size-4 text-gold" />{es ? 'Potencias vendidas hoy' : 'Powers sold today'}</div>
            <strong className="mt-2 block font-display text-3xl font-extrabold tabular-nums text-foreground">{soldToday}</strong>
          </div>
          <div className="surface-panel rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="size-4 text-gold" />{es ? 'Oferta termina en' : 'Offer ends in'}</div>
            <strong className="mt-2 block font-mono text-2xl font-extrabold tabular-nums text-gold">{formatCountdown(countdown)}</strong>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="surface-panel overflow-hidden rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div><p className="eyebrow">{es ? 'Retiros recientes' : 'Recent withdrawals'}</p><h2 className="mt-2 font-display text-xl font-bold text-foreground">{es ? 'Actividad verificada' : 'Verified activity'}</h2></div>
              <CreditCard className="size-5 text-gold" aria-hidden="true" />
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead className="text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground"><tr><th className="pb-2 font-medium">{es ? 'Hora' : 'Time'}</th><th className="pb-2 font-medium">{es ? 'Alias' : 'Alias'}</th><th className="pb-2 font-medium">{es ? 'País' : 'Country'}</th><th className="pb-2 text-right font-medium">{es ? 'Importe' : 'Amount'}</th></tr></thead>
                <tbody>
                  {visibleWithdrawals.map((item, index) => (
                    <tr key={`${item.alias}-${withdrawalOffset}`} className="animate-[pub-fade-in_500ms_ease-out_both] border-t border-white/[0.06]" style={{ animationDelay: `${index * 70}ms` }}>
                      <td className="py-2 text-xs tabular-nums text-muted-foreground">{`${String((new Date().getHours() + 24 - index) % 24).padStart(2, '0')}:${String((new Date().getMinutes() + index * 3) % 60).padStart(2, '0')}`}</td>
                      <td className="py-2 font-medium text-foreground">{item.alias}</td>
                      <td className="py-2" title={item.country}>{item.flag}</td>
                      <td className="py-2 text-right font-mono text-gold">${item.amount.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="surface-panel rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><div><p className="eyebrow">{es ? 'Panel Bullion' : 'Bullion dashboard'}</p><h2 className="mt-2 font-display text-xl font-bold text-foreground">{es ? 'Míralo antes de empezar' : 'See it before you start'}</h2></div><span className="font-mono text-xs text-gold">{activePanel[0]}/03</span></div>
            <div className="mt-4 aspect-[1.55] rounded-2xl border border-gold/20 bg-[linear-gradient(145deg,rgba(214,175,98,0.16),rgba(7,7,10,0.95))] p-3">
              <div className="flex h-full flex-col rounded-xl border border-white/10 bg-black/35 p-3"><div className="flex justify-between"><span className="h-2 w-20 rounded bg-gold/60" /><span className="h-2 w-10 rounded bg-white/15" /></div><div className="mt-5 grid grid-cols-3 gap-2"><span className="h-12 rounded bg-white/10" /><span className="h-12 rounded bg-white/10" /><span className="h-12 rounded bg-gold/20" /></div><span className="mt-auto h-2 w-2/3 rounded bg-white/10" /></div>
            </div>
            <p className="mt-3 text-sm font-semibold text-foreground">{panelTitle}</p><p className="mt-1 text-xs text-muted-foreground">{es ? `Captura de referencia · ${activePanel[2]}` : `Reference capture · ${activePanel[2]}`}</p>
            <div className="mt-4 flex items-center justify-between"><div className="flex gap-1.5" aria-label={es ? 'Seleccionar captura' : 'Select screenshot'}>{PANEL_MARKERS.map((item, index) => <button key={item[0]} type="button" aria-label={`${es ? 'Captura' : 'Screenshot'} ${index + 1}`} aria-current={index === panel ? 'true' : undefined} onClick={() => setPanel(index)} className={`size-2 rounded-full ${index === panel ? 'bg-gold' : 'bg-white/20'}`} />)}</div><CtaLink href="/register" event="cta_create_account" location="live-proof" variant="text" className="min-h-11 text-xs">{es ? 'Empezar desde 49$' : 'Start from $49'}<ArrowRight className="size-3.5" /></CtaLink></div>
          </div>
        </div>
      </Container>
    </section>
  )
}
