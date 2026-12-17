'use client'

import { CheckCircle2, Sparkles } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { pricingCopy } from '@/lib/pricing-copy'
import { quoteSelection, useSelection } from '@/lib/selection'

export function WelcomeOffer({ location: _location }: { location: string }) {
  const { lang } = useLanguage()
  const { selection } = useSelection()
  const p = pricingCopy(lang)
  const q = quoteSelection(selection)
  const applied = q.welcomeApplied

  return (
    <div
      data-spotlight
      className={`group relative overflow-hidden rounded-2xl border p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.05)] transition-colors duration-300 sm:p-5 ${
        applied
          ? 'border-gold/45 bg-[linear-gradient(125deg,rgba(214,175,98,0.17),rgba(214,175,98,0.045)_50%,rgba(255,255,255,0.015))]'
          : 'border-gold/25 bg-[linear-gradient(125deg,rgba(214,175,98,0.12),rgba(214,175,98,0.03)_50%,rgba(255,255,255,0.015))]'
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full bg-gold/10 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-4 left-0 w-px bg-gradient-to-b from-transparent via-gold/60 to-transparent" />
      <div className="relative flex items-start gap-3.5">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl border text-gold transition-transform duration-300 group-hover:scale-105 ${applied ? 'border-gold/50 bg-gold/15' : 'border-gold/30 bg-gold/10'}`}>
          {applied ? <CheckCircle2 className="size-5" aria-hidden="true" /> : <Sparkles className="size-5" aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[0.64rem] uppercase tracking-[0.18em] text-gold">{p.welcomeBadge}</p>
            {applied ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/10 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-wider text-gold-light">
                <span className="pulse-dot" aria-hidden="true" />
                {lang === 'es' ? 'Aplicada automáticamente' : 'Applied automatically'}
              </span>
            ) : null}
          </div>
          <p className="font-display mt-1.5 text-base font-bold text-foreground sm:text-lg">
            {applied ? (lang === 'es' ? 'Primer mes promocional incluido' : 'Promotional first month included') : p.welcomeTitle}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {applied
              ? lang === 'es'
                ? 'Una Network: primer mes USD 49. Renovación mensual USD 99.'
                : 'One Network: first month $49. Monthly renewal $99.'
              : q.multi || q.networkCount > 1
                ? p.welcomeMulti
                : p.welcomePickNetwork}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{p.welcomeTerms}</p>
        </div>
      </div>
    </div>
  )
}
