'use client'

import { useLanguage } from '@/components/language-provider'
import { MULTI_CHAIN_PRICE, PLAN_PRICE } from '@/lib/content'
import { networkTotal, sortNetworks, sortPowers, type Selection } from '@/lib/selection'

export function SelectionSummary({ selection, showNote = true }: { selection: Selection; showNote?: boolean }) {
  const { t } = useLanguage()
  const c = t.config
  const isMulti = selection.networks.includes('MULTI')
  const networks = sortNetworks(selection.networks)
  const powers = sortPowers(selection.powers)
  const total = networkTotal(selection)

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
          <dd className="text-right text-gold">{c.onRequest}</dd>
        </div>
      )}
      <div className="flex items-end justify-between gap-4 border-t border-white/[0.08] pt-4">
        <dt className="text-foreground">{c.total}</dt>
        <dd className="font-display text-2xl font-extrabold text-foreground">
          ${total}
          <span className="text-sm font-medium text-muted-foreground">{c.perMonth}</span>
        </dd>
      </div>
      {showNote && <p className="text-xs leading-relaxed text-muted-foreground">{c.totalNote}</p>}
    </dl>
  )
}
