'use client'

import { useLanguage } from '@/components/language-provider'
import { money, WELCOME_SAVING } from '@/lib/pricing'
import { pricingCopy } from '@/lib/pricing-copy'
import { quoteSelection, sortNetworks, sortPowers, type Selection } from '@/lib/selection'

export function SelectionSummary({ selection, showNote = true }: { selection: Selection; showNote?: boolean }) {
  const { t, lang } = useLanguage()
  const c = t.config
  const p = pricingCopy(lang)
  const q = quoteSelection(selection)
  const networks = sortNetworks(selection.networks)
  const powers = sortPowers(selection.powers)
  const canPayDirectly = !q.pending

  return (
    <dl className="space-y-3 text-sm">
      <div className="flex items-start justify-between gap-4">
        <dt className="text-muted-foreground">{c.networksRow}</dt>
        <dd className="text-right font-medium text-foreground">{q.multi ? c.multiTitle : networks.join(' · ')}</dd>
      </div>
      {q.welcomeApplied && (
        <div className="flex items-start justify-between gap-4">
          <dt className="text-gold">{p.welcomeAppliedRow}</dt>
          <dd className="text-right font-mono text-gold">−{money(WELCOME_SAVING, lang)}</dd>
        </div>
      )}
      {q.welcomeBlockedBy === 'multi' && <p className="text-xs leading-relaxed text-muted-foreground">{p.welcomeMulti}</p>}
      <div className="flex items-start justify-between gap-4">
        <dt className="text-muted-foreground">{c.powersRow}</dt>
        <dd className="text-right font-medium text-foreground">{powers.length > 0 ? `x1 + ${powers.join(', ')}` : c.powersOnly}</dd>
      </div>
      <div className="space-y-2 border-t border-white/[0.08] pt-4">
        <div className="flex items-end justify-between gap-4">
          <dt className="font-medium text-foreground">{lang === 'es' ? (q.pending ? 'Subtotal sujeto a cotización' : 'Primer mes') : (q.pending ? 'Subtotal subject to quote' : 'First month')}</dt>
          <dd className="shrink-0 font-display text-2xl font-extrabold tabular-nums text-gold">{money(q.firstMonth, lang)}</dd>
        </div>
        {(q.networkCount > 0) && (
          <div className="flex items-end justify-between gap-4 text-muted-foreground">
            <dt>{lang === 'es' ? (q.pending ? 'Renovación parcial' : 'Renovación mensual opcional') : (q.pending ? 'Partial renewal' : 'Optional monthly renewal')}</dt>
            <dd className="shrink-0 font-display text-base font-bold tabular-nums text-foreground/90">
              {money(q.renewal, lang)}
              <span className="text-xs font-medium text-muted-foreground">{p.perMonth}</span>
            </dd>
          </div>
        )}
      </div>
      {showNote && (
        <div className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
          {q.welcomeApplied && <p>{p.renewalNote}</p>}
          {q.pending && <p>{p.pendingNote}</p>}
          {canPayDirectly ? <p>{p.finalNote}</p> : <p>{lang === 'es' ? 'Esta selección requiere confirmación de un asesor antes de pagar.' : 'This selection requires confirmation from an advisor before payment.'}</p>}
        </div>
      )}
    </dl>
  )
}

