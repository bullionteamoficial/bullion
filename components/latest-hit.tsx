'use client'

import { Eye, Hourglass } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { useLanguage } from '@/components/language-provider'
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
  const { lang } = useLanguage()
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
      text: `${lang === 'es' ? 'Nuevo' : 'New'} · ${event.category} · ${formatUsd(event.value)}`,
    })
    const timer = window.setTimeout(() => setNotice(null), NOTICE_DURATION_MS)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, eventStatus])

  const statusLabels = lang === 'es'
    ? { QUEUED: 'EN COLA', PROCESSING: 'PROCESANDO', VERIFIED: 'VERIFICADO', REJECTED: 'RECHAZADO' }
    : STATUS_LABEL
  const withdrawable = event?.status === 'VERIFIED'

  return (
    <section
      aria-label={lang === 'es' ? 'Último HIT' : 'Latest HIT'}
      className="dashboard-hit-spotlight dashboard-card glass-panel relative isolate overflow-hidden px-4 py-4 sm:px-5 sm:py-5 lg:flex lg:h-full lg:flex-col lg:justify-center [--panel-accent:var(--bullion-gold)]"
    >
      <div className="relative flex min-h-6 items-center justify-between gap-3 pb-2">
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold/80 sm:text-[11px]">{lang === 'es' ? 'Último HIT' : 'Latest HIT'}</h2>
        <p role="status" aria-live="polite" className="min-w-0 truncate text-[10px] font-semibold tabular-nums text-gold sm:text-[11px]">
          {notice ? (
            <span key={notice.key} className="animate-hit-notice inline-block">
              {notice.text}
            </span>
          ) : (
            <span className="uppercase tracking-[0.16em] text-dim">Live feed</span>
          )}
        </p>
      </div>

      {!event ? (
        <div className="relative flex min-h-[9rem] flex-col items-center justify-center gap-2 px-4 py-6 text-center">
          <Hourglass className="size-5 text-gold/70" aria-hidden="true" />
          <p className="text-sm text-ink">{lang === 'es' ? 'Esperando el primer HIT' : 'Waiting for the first HIT'}</p>
          <p className="text-xs text-dim">{lang === 'es' ? 'Pulsa Iniciar para comenzar el proceso.' : 'Press Start to begin the process.'}</p>
        </div>
      ) : (
        <div key={event.id} className={cn('relative pt-2 lg:pt-4', notice && 'animate-hit-premium')}>
          {notice ? (
            <span
              key={notice.key}
              aria-hidden="true"
              className="animate-hit-flash pointer-events-none absolute -inset-5 bg-[radial-gradient(circle_at_50%_35%,rgba(243,215,138,0.28),transparent_62%)]"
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
              {statusLabels[event.status]}
            </span>
          </div>

          <div className="relative mt-4 flex items-end justify-between gap-3 lg:mt-6">
            <div className="min-w-0">
              <p className="mb-1 text-[9px] uppercase tracking-[0.18em] text-dim">{lang === 'es' ? 'Valor verificado' : 'Verified value'}</p>
              <p
                key={event.id}
                className="animate-value-flash gold-metal min-w-0 truncate font-display text-[clamp(2.15rem,9vw,3.6rem)] font-black leading-none tracking-[-0.045em] tabular-nums"
              >
                {formatUsd(event.value)}
              </p>
            </div>
            <div className="shrink-0 text-right text-[11px] tabular-nums text-dim">
              <p>{formatAmount(event.amount, event.category)}</p>
              <p className="mt-0.5">{formatTime(event.timestamp)}</p>
            </div>
          </div>

          <div className="relative mt-4 flex gap-2 lg:mt-5">
            <button
              type="button"
              onClick={() => onView(event.id)}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-white/30 hover:bg-white/[0.04] active:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <Eye className="size-3.5" aria-hidden="true" />
              {lang === 'es' ? 'Ver detalles' : 'View details'}
            </button>
            {withdrawable ? (
              <WithdrawButton
                className="flex-1"
                onClick={() => onWithdraw(event.id)}
                disabled={!withdrawalsEnabled}
                loading={withdrawBusyId === event.id}
                disabledReason={withdrawalsNote ?? (lang === 'es' ? 'Retiros no disponibles por ahora.' : 'Withdrawals are currently unavailable.')}
              />
            ) : null}
          </div>
        </div>
      )}
    </section>
  )
}
