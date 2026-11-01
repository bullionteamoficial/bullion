'use client'

import { Eye } from 'lucide-react'
import { useRef } from 'react'

import { useLanguage } from '@/components/language-provider'
import { WithdrawButton } from '@/components/withdraw-button'
import type { SimEvent } from '@/lib/types'
import { STATUS_BADGE, STATUS_LABEL, cn, formatTime, formatUsd, shortId } from '@/lib/utils'

interface RecentHitsProps {
  events: SimEvent[]
  withdrawalsEnabled: boolean
  withdrawalsNote?: string | null
  withdrawBusyId: string | null
  onView: (id: string) => void
  onWithdraw: (id: string) => void
  onOpenFull: () => void
}

/** Condensed mobile preview of the latest HITS; the full history stays in its disclosure. */
export function RecentHits({
  events,
  withdrawalsEnabled,
  withdrawalsNote,
  withdrawBusyId,
  onView,
  onWithdraw,
  onOpenFull,
}: RecentHitsProps) {
  // Rows present on first render are not "new", so a reload never re-highlights them.
  const { lang } = useLanguage()
  const statusLabels = lang === 'es'
    ? { QUEUED: 'EN COLA', PROCESSING: 'PROCESANDO', VERIFIED: 'VERIFICADO', REJECTED: 'RECHAZADO' }
    : STATUS_LABEL
  const initialIds = useRef<Set<string>>(new Set(events.map((event) => event.id)))

  if (events.length === 0) return null

  return (
    <section aria-label={lang === 'es' ? 'HITS recientes' : 'Recent HITS'} className="sm:hidden">
      <div className="flex items-center justify-between gap-3 pb-1">
        <h2 className="text-[11px] uppercase tracking-[0.22em] text-dim">{lang === 'es' ? 'HITS recientes' : 'Recent HITS'}</h2>
        <button
          type="button"
          onClick={onOpenFull}
          className="-my-2 inline-flex min-h-11 items-center text-xs font-medium text-gold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {lang === 'es' ? 'Ver historial completo' : 'View full history'}
        </button>
      </div>

      <ul className="flex flex-col">
        {events.map((event, index) => {
          const isNew = !initialIds.current.has(event.id)
          return (
            <li
              key={event.id}
              className={cn(
                'flex h-[5.75rem] flex-col justify-between border-t border-white/[0.07] py-2',
                isNew && 'animate-hit-row',
                index === 2 && '[@media(max-height:760px)]:hidden',
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="text-sm font-bold tracking-widest text-ink">{event.category}</span>
                  <span className="truncate text-[11px] tabular-nums text-dim">{shortId(event.id)}</span>
                  <span
                    className={cn(
                      'shrink-0 rounded border px-1.5 py-px text-[9px] font-bold tracking-widest',
                      STATUS_BADGE[event.status],
                    )}
                  >
                    {statusLabels[event.status]}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[15px] font-semibold tabular-nums text-ink">
                  {formatUsd(event.value)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] tabular-nums text-dim">{formatTime(event.timestamp)}</span>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onView(event.id)}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:border-white/30 hover:bg-white/[0.04] active:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    <Eye className="size-3.5" aria-hidden="true" />
                    {lang === 'es' ? 'Detalles' : 'Details'}
                  </button>
                  {event.status === 'VERIFIED' ? (
                    <WithdrawButton
                      className="px-3 tracking-[0.1em]"
                      onClick={() => onWithdraw(event.id)}
                      disabled={!withdrawalsEnabled}
                      loading={withdrawBusyId === event.id}
                      disabledReason={withdrawalsNote ?? (lang === 'es' ? 'Retiros no disponibles por ahora.' : 'Withdrawals are currently unavailable.')}
                    />
                  ) : null}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
