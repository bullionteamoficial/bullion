'use client'

import { ArrowUpRight, Check, Eye } from 'lucide-react'
import { memo } from 'react'

import { useLanguage } from '@/components/language-provider'
import { NeonButton } from '@/components/neon-button'
import { CATEGORIES, formatAmount } from '@/lib/simulation'
import type { SimEvent } from '@/lib/types'
import { STATUS_BADGE, STATUS_LABEL, cn, formatTime, formatUsd, maskId } from '@/lib/utils'

interface EventCardProps {
  event: SimEvent
  onView: (id: string) => void
  onToggleReviewed: (id: string) => void
  onWithdraw: (id: string) => void
  withdrawalsEnabled: boolean
  withdrawalDisabledReason: string
}

export const EventCard = memo(function EventCard({
  event,
  onView,
  onToggleReviewed,
  onWithdraw,
  withdrawalsEnabled,
  withdrawalDisabledReason,
}: EventCardProps) {
  const { lang } = useLanguage()
  const statusLabels = lang === 'es'
    ? { QUEUED: 'EN COLA', PROCESSING: 'PROCESANDO', VERIFIED: 'VERIFICADO', REJECTED: 'RECHAZADO' }
    : STATUS_LABEL
  const def = CATEGORIES[event.category]

  return (
    <article
      className="dashboard-event-card hover-lift animate-event-in rounded-xl border bg-black/25 p-3 sm:p-4"
      style={{
        borderColor: `color-mix(in oklab, ${def.colorVar} 28%, transparent)`,
        boxShadow: `inset 0 0 24px -16px ${def.colorVar}`,
      }}
    >
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold tracking-widest" style={{ color: def.colorVar }}>
            {event.category}
          </p>
          <p className="truncate text-xs tabular-nums text-dim">{maskId(event.id)}</p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded border px-2 py-0.5 text-[10px] font-bold tracking-widest',
            STATUS_BADGE[event.status],
          )}
        >
          {statusLabels[event.status]}
        </span>
      </header>

      <p className="mt-3 font-display text-lg font-bold tabular-nums text-neon-green text-glow">
        {formatAmount(event.amount, event.category)}
      </p>

      <dl className="mt-2 grid grid-cols-2 gap-2 text-[10px] uppercase tracking-widest">
        <div>
          <dt className="text-dim">{lang === 'es' ? 'Valor' : 'Value'}</dt>
          <dd className="mt-0.5 text-sm font-semibold normal-case tracking-normal text-ink">
            {formatUsd(event.value)}
          </dd>
        </div>
        <div>
          <dt className="text-dim">{lang === 'es' ? 'Hora' : 'Time'}</dt>
          <dd className="mt-0.5 text-sm font-semibold normal-case tracking-normal tabular-nums text-ink">
            {formatTime(event.timestamp)}
          </dd>
        </div>
      </dl>

      <div className="mt-3 flex flex-wrap gap-2">
        <NeonButton tone="cyan" size="sm" onClick={() => onView(event.id)}>
          <Eye className="size-3.5" aria-hidden="true" />
          {lang === 'es' ? 'Ver detalles' : 'View details'}
        </NeonButton>
        {event.status === 'VERIFIED' ? (
          <NeonButton
            tone="green"
            size="sm"
            onClick={() => onWithdraw(event.id)}
            disabled={!withdrawalsEnabled}
            title={!withdrawalsEnabled ? withdrawalDisabledReason : undefined}
          >
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
            {lang === 'es' ? 'RETIRAR' : 'WITHDRAW'}
          </NeonButton>
        ) : (
          <NeonButton tone={event.reviewed ? 'green' : 'ghost'} size="sm" aria-pressed={event.reviewed} onClick={() => onToggleReviewed(event.id)}>
            <Check className="size-3.5" aria-hidden="true" />
            {event.reviewed ? (lang === 'es' ? 'Revisado' : 'Reviewed') : (lang === 'es' ? 'Marcar revisado' : 'Mark reviewed')}
          </NeonButton>
        )}
      </div>
    </article>
  )
})
