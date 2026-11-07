'use client'

import { useId } from 'react'
import { Sparkles } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { trackEvent } from '@/lib/analytics'
import { pricingCopy } from '@/lib/pricing-copy'
import { quoteSelection, useSelection } from '@/lib/selection'

export function WelcomeOffer({ location }: { location: string }) {
  const { lang } = useLanguage()
  const { selection, setWelcome } = useSelection()
  const id = useId()
  const p = pricingCopy(lang)
  const q = quoteSelection(selection)
  const isMulti = q.multi
  const checked = selection.welcome && !isMulti
  const hint = isMulti ? p.welcomeMulti : q.networkCount === 0 ? p.welcomePickNetwork : null

  return (
    <div className="rounded-2xl border border-gold/25 bg-gradient-to-br from-gold/[0.08] via-gold/[0.025] to-transparent p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Sparkles className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-mono text-[0.65rem] uppercase tracking-widest text-gold">{p.welcomeBadge}</p>
          <p className="font-display mt-1 text-base font-bold text-foreground">{p.welcomeTitle}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{p.welcomeText}</p>
        </div>
      </div>
      <label htmlFor={id} className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-foreground has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={isMulti}
          onChange={(event) => {
            setWelcome(event.target.checked)
            trackEvent('welcome_offer_toggle', { location, enabled: event.target.checked })
          }}
          className="size-5 accent-[#d6af62]"
        />
        <span>{p.welcomeToggle}</span>
      </label>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{p.welcomeTerms}</p>
      {checked && <p role="status" className="mt-2 text-xs font-medium text-gold">{lang === 'es' ? 'La oferta Welcome requiere validación del equipo antes de generar un pago.' : 'Welcome requires team approval before payment can be created.'}</p>}
    </div>
  )
}
