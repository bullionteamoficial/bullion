'use client'

import { useLanguage } from '@/components/language-provider'
import { MULTI_CHAIN_PRICE, PLAN_PRICE, POWER_X2_PRICE } from '@/lib/content'
import { networkTotal, sortNetworks, sortPowers, type Selection } from '@/lib/selection'

export function SelectionSummary({ selection, showNote = true }: { selection: Selection; showNote?: boolean }) {
  const { t, lang } = useLanguage()
  const c = t.config
  const isMulti = selection.networks.includes('MULTI')
  const networks = sortNetworks(selection.networks)
  const powers = sortPowers(selection.powers)
  const baseTotal = networkTotal(selection)
  const hasX2 = powers.includes('x2')
  const total = baseTotal + (hasX2 ? POWER_X2_PRICE : 0)
  const hasUnpricedPowers = powers.some((power) => power !== 'x2')

  return (
    <dl className="space-y-4 text-sm">
      <div className="flex items-start justify-between gap-4">
        <dt className="text-muted-foreground">{c.networksRow}</dt>
        <dd className="text-right font-medium text-foreground">{isMulti ? c.multiTitle : networks.join(' · ')}</dd>
      </div>
      <div className="flex items-start justify-between gap-4">
        <dt className="text-muted-foreground">{c.licensesRow}</dt>
        <dd className="text-right font-mono text-foreground">
          {isMulti ? `$${MULTI_CHAIN_PRICE}` : `${networks.length} × $${PLAN_PRICE}`}
        </dd>
      </div>
      <div className="flex items-start justify-between gap-4">
        <dt className="text-muted-foreground">{c.powersRow}</dt>
        <dd className="text-right font-medium text-foreground">
          {powers.length > 0 ? `x1 + ${powers.join(', ')}` : c.powersOnly}
        </dd>
      </div>
      {powers.length > 0 && (
        <div className="flex items-start justify-between gap-4">
          <dt className="text-muted-foreground">{c.extraPowersRow}</dt>
          <dd className="text-right text-gold">{[hasX2 ? `+${POWER_X2_PRICE}${c.perMonth}` : null, hasUnpricedPowers ? c.onRequest : null].filter(Boolean).join(' · ')}</dd>
        </div>
      )}
      <div className="flex items-end justify-between gap-4 border-t border-white/[0.08] pt-4">
        <dt className="text-foreground">{hasX2 ? (lang === 'es' ? 'Total mensual conocido' : 'Known monthly total') : c.total}</dt>
        <dd className="font-display text-2xl font-extrabold text-foreground">
          ${total}
          <span className="text-sm font-medium text-muted-foreground">{c.perMonth}</span>
        </dd>
      </div>
      {showNote && <p className="text-xs leading-relaxed text-muted-foreground">{hasUnpricedPowers ? (lang === 'es' ? 'Los demás Powers se cotizan aparte; el total mostrado no es el precio final.' : 'Other Powers are quoted separately; the displayed total is not the final price.') : (hasX2 ? (t.nav.language === 'Idioma' ? 'Incluye Power x2; el precio final se confirma antes del pago.' : 'Includes Power x2; final price is confirmed before payment.') : c.totalNote)}</p>}
    </dl>
  )
}
