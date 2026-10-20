'use client'

import { Eye, Hourglass } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { WithdrawButton } from '@/components/withdraw-button'
import { CATEGORIES, formatAmount } from '@/lib/simulation'
import type { SimEvent } from '@/lib/types'
import { STATUS_BADGE, STATUS_LABEL, cn, formatTime, formatUsd, shortId } from '@/lib/utils'

interface LatestHitProps {
  event: SimEvent | null
  withdrawalsEnabled: boolean
  withdrawalsNote?: string | null
  withdrawBusyId: string | null
  onView: (id: string) => void
  onWithdraw: (id: string) => void
}

const NOTICE_DURATION_MS = 2800

interface Notice {
  key: number
  text: string
}

/** Mobile spotlight for the most recent HIT, with a brief in-flow notice when a new one is validated. */
export function LatestHit({ event, withdrawalsEnabled, withdrawalsNote, withdrawBusyId, onView, onWithdraw }: LatestHitProps) {
  const [notice, setNotice] = useState<Notice | null>(null)
  // Seeded with the HIT already present on mount so a reload never replays its notice.
  const announcedId = useRef<string | null>(event?.status === 'VERIFIED' ? event.id : null)
  const noticeCounter = useRef(0)

  const eventId = event?.id
  const eventStatus = event?.status

  useEffect(() => {
    if (!event || eventStatus !== 'VERIFIED' || announcedId.current === eventId) return
    announcedId.current = eventId ?? null
    noticeCounter.current += 1
    setNotice({
      key: noticeCounter.current,
      text: `Nuevo · ${event.category} · ${formatUsd(event.value)}`,
    })
    const timer = window.setTimeout(() => setNotice(null), NOTICE_DURATION_MS)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, eventStatus])

  const withdrawable = event?.status === 'VERIFIED'

  return (
    <section aria-label="Último HIT" className="sm:hidden">
      <div className="flex min-h-6 items-center justify-between gap-3 pb-2">
        <h2 className="text-[11px] uppercase tracking-[0.22em] text-dim">Último HIT</h2>
        <p role="status" aria-live="polite" className="min-w-0 truncate text-[11px] font-semibold tabular-nums text-gold">
          {notice ? (
            <span key={notice.key} className="animate-hit-notice inline-block">
              {notice.text}
            </span>
          ) : null}
        </p>
      </div>

      {!event ? (
        <div className="flex min-h-[8.5rem] flex-col items-center justify-center gap-2 border-y border-white/[0.07] px-4 py-6 text-center">
          <Hourglass className="size-5 text-gold/70" aria-hidden="true" />
          <p className="text-sm text-ink">Esperando el primer HIT</p>
          <p className="text-xs text-dim">Pulsa Iniciar para comenzar el proceso.</p>
        </div>
      ) : (
        <div className="relative border-y border-gold/20 bg-gradient-to-b from-gold/[0.05] to-transparent py-4">
          {notice ? (
            <span
              key={notice.key}
              aria-hidden="true"
              className="animate-hit-flash pointer-events-none absolute inset-0 bg-gradient-to-b from-gold/15 to-transparent"
            />
          ) : null}

          <div className="relative flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ background: CATEGORIES[event.category].colorVar }}
                aria-hidden="true"
              />
              <span className="text-sm font-bold tracking-widest text-ink">{event.category}</span>
              <span className="truncate text-[11px] tabular-nums text-dim">{shortId(event.id)}</span>
            </div>
            <span
              className={cn(
                'shrink-0 rounded border px-2 py-0.5 text-[10px] font-bold tracking-widest',
                STATUS_BADGE[event.status],
              )}
            >
              {STATUS_LABEL[event.status]}
            </span>
          </div>

          <div className="relative mt-3 flex items-end justify-between gap-3">
            <p
              key={event.id}
              className="animate-value-flash gold-metal gold-metal--quiet min-w-0 truncate font-display text-3xl font-black leading-none tabular-nums"
            >
              {formatUsd(event.value)}
            </p>
            <div className="shrink-0 text-right text-[11px] tabular-nums text-dim">
              <p>{formatAmount(event.amount, event.category)}</p>
              <p className="mt-0.5">{formatTime(event.timestamp)}</p>
            </div>
          </div>

          <div className="relative mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => onView(event.id)}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-white/30 hover:bg-white/[0.04] active:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <Eye className="size-3.5" aria-hidden="true" />
              Ver detalles
            </button>
            {withdrawable ? (
              <WithdrawButton
                className="flex-1"
                onClick={() => onWithdraw(event.id)}
                disabled={!withdrawalsEnabled}
                loading={withdrawBusyId === event.id}
                disabledReason={withdrawalsNote ?? 'Retiros no disponibles por ahora.'}
              />
            ) : null}
          </div>
        </div>
      )}
    </section>
  )
}
