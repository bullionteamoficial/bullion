'use client'

import { Download, ListChecks } from 'lucide-react'

import { useLanguage } from '@/components/language-provider'
import { EventCard } from '@/components/event-card'
import { NeonButton } from '@/components/neon-button'
import type { SimEvent } from '@/lib/types'
import { formatUsd } from '@/lib/utils'

interface EventHistoryProps {
  events: SimEvent[]
  totalEvents: number
  totalSimulatedValue: number
  onView: (id: string) => void
  onToggleReviewed: (id: string) => void
  onWithdraw: (id: string) => void
  withdrawalsEnabled: boolean
  withdrawalDisabledReason: string
  onExportJson: () => void
  onExportCsv: () => void
}

export function EventHistory({
  events,
  totalEvents,
  totalSimulatedValue,
  onView,
  onToggleReviewed,
  onWithdraw,
  withdrawalsEnabled,
  withdrawalDisabledReason,
  onExportJson,
  onExportCsv,
}: EventHistoryProps) {
  const { lang } = useLanguage()
  return (
    <section
      aria-labelledby="hits-title"
      className="dashboard-card glass-panel animate-enter overflow-hidden [--panel-accent:var(--bullion-green)]"
    >
      <header className="flex flex-col gap-3 border-b border-white/10 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            id="hits-title"
            className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-neon-green"
          >
            <ListChecks className="size-4" aria-hidden="true" />
            {'$ ./HITS.LOG'}
          </h2>
          <p className="mt-1 text-[10px] uppercase tracking-widest text-dim">
            {lang === 'es' ? `REGISTRO HIT · ${totalEvents} TOTAL · ${events.length} HISTORIAL` : `HIT LOG · ${totalEvents} TOTAL · ${events.length} HISTORY`}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 lg:justify-start">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-dim">
              {lang === 'es' ? 'Valor total' : 'Total value'}
            </p>
            <p className="font-display text-xl font-bold tabular-nums text-neon-green text-glow">
              {formatUsd(totalSimulatedValue)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <NeonButton tone="green" size="sm" onClick={onExportJson} disabled={events.length === 0}>
              <Download className="size-3.5" aria-hidden="true" />
              Export · JSON
            </NeonButton>
            <NeonButton tone="ghost" size="sm" onClick={onExportCsv} disabled={events.length === 0}>
              <Download className="size-3.5" aria-hidden="true" />
              CSV
            </NeonButton>
          </div>
        </div>
      </header>

      {events.length === 0 ? (
        <div className="px-4 py-8 text-center sm:py-14">
          <p className="text-sm text-dim">{lang === 'es' ? 'Sin HITS todavía' : 'No HITS yet'}</p>
          <p className="mt-1 text-[10px] uppercase tracking-widest text-dim/70">
            {lang === 'es' ? 'Pulsa INICIAR para comenzar' : 'Press START to begin'}
          </p>
        </div>
      ) : (
        <div className="dashboard-history grid max-h-[40rem] gap-3 overflow-y-auto p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onView={onView}
              onToggleReviewed={onToggleReviewed}
              onWithdraw={onWithdraw}
              withdrawalsEnabled={withdrawalsEnabled}
              withdrawalDisabledReason={withdrawalDisabledReason}
            />
          ))}
        </div>
      )}
    </section>
  )
}
