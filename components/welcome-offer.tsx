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
    <div className="rounded-2xl border border-gold/35 bg-gradient-to-br from-gold/[0.12] via-gold/[0.04] to-transparent p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.05)] sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold">
          {applied ? <CheckCircle2 className="size-5" aria-hidden="true" /> : <Sparkles className="size-5" aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[0.65rem] uppercase tracking-widest text-gold">{p.welcomeBadge}</p>
            {applied ? (
              <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-gold">
                {lang === 'es' ? 'Aplicada automáticamente' : 'Applied automatically'}
              </span>
            ) : null}
          </div>
          <p className="font-display mt-1 text-base font-bold text-foreground">
            {applied ? (lang === 'es' ? 'Primer mes promocional incluido' : 'Promotional first month included') : p.welcomeTitle}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {applied
              ? lang === 'es' ? 'Una Network: primer mes USD 49. Renovación mensual USD 99.' : 'One Network: first month $49. Monthly renewal $99.'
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
