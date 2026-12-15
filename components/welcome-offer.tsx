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
    <div className="rounded-2xl border border-gold/30 bg-gold/[0.05] p-4">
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
            {applied ? (lang === 'es' ? 'USD 49 el primer mes' : '$49 for the first month') : p.welcomeTitle}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {applied
              ? lang === 'es' ? 'Después, renovación opcional a USD 99/mes.' : 'Then optional renewal at $99/month.'
              : q.multi || q.networkCount > 1
                ? p.welcomeMulti
                : p.welcomePickNetwork}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {lang === 'es' ? 'Una vez por cliente nuevo, para una sola red. Sujeto a verificación en tu cuenta.' : 'Once per new customer for a single Network. Subject to account eligibility.'}
          </p>
        </div>
      </div>
    </div>
  )
}

