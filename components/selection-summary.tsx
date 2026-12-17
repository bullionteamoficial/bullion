'use client'

import { useLanguage } from '@/components/language-provider'
import { PLAN_PRICE } from '@/lib/content'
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
      <div className="flex items-start justify-between gap-4">
        <dt className="text-muted-foreground">{c.licensesRow}</dt>
        <dd className="text-right font-mono text-[0.8rem] text-foreground/90">
          {q.multi ? money(q.networkRenewal, lang) : `${q.networkCount} × ${money(PLAN_PRICE, lang)}`}
        </dd>
      </div>
      {q.welcomeApplied && (
        <div className="flex items-start justify-between gap-4 rounded-lg border border-gold/20 bg-gold/[0.06] px-2.5 py-2">
          <dt className="font-medium text-gold">{p.welcomeAppliedRow}</dt>
          <dd className="text-right font-mono text-gold">−{money(WELCOME_SAVING, lang)}</dd>
        </div>
      )}
      {q.welcomeBlockedBy === 'multi' && <p className="text-xs leading-relaxed text-muted-foreground">{p.welcomeMulti}</p>}
      <div className="flex items-start justify-between gap-4">
        <dt className="text-muted-foreground">{c.powersRow}</dt>
        <dd className="text-right font-medium text-foreground">{powers.length > 0 ? `x1 + ${powers.join(', ')}` : c.powersOnly}</dd>
      </div>
      {powers.length > 0 && (
        <div className="flex items-start justify-between gap-4">
          <dt className="text-muted-foreground">{c.extraPowersRow}</dt>
          <dd className="text-right text-gold">
            {[
              q.x2Amount !== null ? `x2 +${money(q.x2Amount, lang)}${p.perMonth}` : null,
              q.x2Pending ? `x2 · ${p.x2Pending}` : null,
              q.quotedPowers.length > 0 ? `${q.quotedPowers.join(', ')} · ${p.quote}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </dd>
        </div>
      )}
      <div className="space-y-2.5 border-t border-white/[0.09] pt-4">
        <div className="flex items-end justify-between gap-4">
          <dt className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">{lang === 'es' ? (q.pending ? 'Precio parcial del primer mes' : 'Precio base · primer mes') : (q.pending ? 'Partial first-month price' : 'Base price · first month')}</dt>
          <dd key={money(q.firstMonth, lang)} className="price-pop font-display text-[1.85rem] font-extrabold leading-none tracking-tight text-gold-gradient">{money(q.firstMonth, lang)}</dd>
        </div>
        {(q.networkCount > 0) && (
          <div className="flex items-end justify-between gap-4 text-muted-foreground">
            <dt>{lang === 'es' ? (q.pending ? 'Renovación parcial' : 'Renovación mensual') : (q.pending ? 'Partial renewal' : 'Monthly renewal')}</dt>
            <dd className="font-display text-base font-bold text-foreground/90">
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
