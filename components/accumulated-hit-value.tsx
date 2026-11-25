'use client'

import { TrendingUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { useLanguage } from '@/components/language-provider'
import { cn, formatUsd } from '@/lib/utils'

export interface DailyHitBudget {
  power: 1 | 2
  spentCents: number | null
  capCents: number
  unavailable: boolean
}

interface AccumulatedHitValueProps {
  value: number
  validHits: number
  latestEventId?: string
  variant?: 'standalone' | 'integrated' | 'compact'
  dailyBudget?: DailyHitBudget | null
}

const VALUE_ANIMATION_MS = 900

export function AccumulatedHitValue({ value, validHits, latestEventId, variant = 'standalone', dailyBudget }: AccumulatedHitValueProps) {
  const { lang } = useLanguage()
  const integrated = variant === 'integrated'
  const compact = variant === 'compact'
  const titleId = compact
    ? 'compact-accumulated-value-title'
    : integrated
      ? 'integrated-accumulated-value-title'
      : 'accumulated-value-title'
  const previousValue = useRef(value)
  const animationFrame = useRef<number | null>(null)
  const [displayedValue, setDisplayedValue] = useState(value)

  useEffect(() => {
    const startValue = previousValue.current
    previousValue.current = value

    if (animationFrame.current !== null) window.cancelAnimationFrame(animationFrame.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || startValue === value) {
      setDisplayedValue(value)
      return
    }

    const startedAt = performance.now()
    const difference = value - startValue

    const animate = (now: number) => {
      const progress = Math.min((now - startedAt) / VALUE_ANIMATION_MS, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayedValue(startValue + difference * eased)
      if (progress < 1) animationFrame.current = window.requestAnimationFrame(animate)
    }

    animationFrame.current = window.requestAnimationFrame(animate)
    return () => {
      if (animationFrame.current !== null) window.cancelAnimationFrame(animationFrame.current)
    }
  }, [value])

  if (compact) {
    return (
      <section
        aria-labelledby={titleId}
        className="mining-compact-value relative isolate overflow-hidden rounded-xl border border-gold/15 bg-black/25 px-3 py-2"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_20%,rgba(227,189,98,0.12),transparent_55%)]" aria-hidden="true" />
        <span key={latestEventId ?? 'initial'} className="animate-total-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p id={titleId} className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold/80">
              {lang === 'es' ? 'Valor acumulado' : 'Accumulated value'}
            </p>
            <p
              key={latestEventId ?? 'initial'}
              className="animate-accumulated-value mt-0.5 truncate font-display text-[clamp(1.3rem,6vw,1.6rem)] font-black leading-none tracking-[-0.04em] tabular-nums text-ink"
            >
              <span className="gold-metal" aria-hidden="true">{formatUsd(displayedValue)}</span>
              <span className="sr-only" aria-live="polite">{lang === 'es' ? 'Valor acumulado' : 'Accumulated value'} {formatUsd(value)}</span>
            </p>
          </div>
          <p className="shrink-0 border-l border-white/[0.07] pl-3 text-right">
            <span className="block text-[9px] uppercase tracking-[0.14em] text-dim">{lang === 'es' ? 'Confirmados' : 'Confirmed'}</span>
            <span className="font-display text-xs font-bold tabular-nums text-neon-green">{validHits.toLocaleString('en-US')} HITS</span>
          </p>
        </div>
        {dailyBudget ? <DailyHitBudgetDetails budget={dailyBudget} lang={lang} /> : null}
      </section>
    )
  }

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'dashboard-value-spotlight relative isolate overflow-hidden [--panel-accent:var(--bullion-gold)]',
        integrated
          ? 'mining-integrated-value rounded-xl border border-gold/15 bg-black/25 px-3.5 py-2.5'
          : 'dashboard-card glass-panel px-3.5 py-3 sm:h-full sm:px-4 sm:py-4',
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_20%,rgba(227,189,98,0.15),transparent_48%)]" aria-hidden="true" />
      <span key={latestEventId ?? 'initial'} className="animate-total-sheen pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="dashboard-value-heading relative flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p id={titleId} className="text-[9px] font-semibold uppercase tracking-[0.22em] text-gold/80 sm:text-[10px]">
            {lang === 'es' ? 'Valor acumulado' : 'Accumulated value'}
          </p>
          <p className="mt-0.5 hidden text-[9px] uppercase tracking-[0.14em] text-dim sm:block">{lang === 'es' ? 'HITS validados' : 'Validated HITS'}</p>
        </div>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-gold/20 bg-gold/[0.05] text-gold sm:size-8">
          <TrendingUp className="size-3.5" aria-hidden="true" />
        </span>
      </div>

      <p
        key={latestEventId ?? 'initial'}
        className="dashboard-value-amount animate-accumulated-value relative mt-2 truncate font-display text-[clamp(1.55rem,7vw,3rem)] font-black leading-none tracking-[-0.045em] tabular-nums text-ink sm:mt-3 lg:text-[2.15rem]"
      >
        <span className="gold-metal" aria-hidden="true">{formatUsd(displayedValue)}</span>
        <span className="sr-only" aria-live="polite">{lang === 'es' ? 'Valor acumulado' : 'Accumulated value'} {formatUsd(value)}</span>
      </p>

      <div className="dashboard-value-confirmed relative mt-2.5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-2 sm:mt-3 sm:pt-2.5">
        <span className="text-[10px] uppercase tracking-[0.16em] text-dim">{lang === 'es' ? 'Confirmados' : 'Confirmed'}</span>
        <span className="font-display text-sm font-bold tabular-nums text-neon-green">{validHits.toLocaleString('en-US')} HITS</span>
      </div>
      {dailyBudget ? <DailyHitBudgetDetails budget={dailyBudget} lang={lang} /> : null}
    </section>
  )
}

function DailyHitBudgetDetails({ budget, lang }: { budget: DailyHitBudget; lang: 'es' | 'en' }) {
  return (
    <dl className="relative col-span-full mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-white/[0.07] pt-2.5 text-xs">
      <div>
        <dt className="text-muted-foreground">{lang === 'es' ? 'HITS de hoy' : 'Today’s HITS'} · x{budget.power}</dt>
        <dd className="font-semibold tabular-nums text-ink">{budget.spentCents === null ? '—' : formatUsd(budget.spentCents / 100)}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">{lang === 'es' ? 'Límite diario' : 'Daily limit'} · x{budget.power}</dt>
        <dd className="font-semibold tabular-nums text-ink">{formatUsd(budget.capCents / 100)}</dd>
      </div>
      <div className="col-span-full text-[11px] text-muted-foreground">
        <dt className="sr-only">{lang === 'es' ? 'Zona horaria del límite' : 'Limit time zone'}</dt>
        <dd>{lang === 'es' ? 'Reinicio a medianoche de Argentina' : 'Resets at midnight in Argentina'}</dd>
      </div>
      {budget.unavailable ? (
        <div className="col-span-full text-[11px] text-amber-300">
          <dt className="sr-only">{lang === 'es' ? 'Almacenamiento' : 'Storage'}</dt>
          <dd role="status">{lang === 'es' ? 'No se pueden guardar HITS de x1 o x2 en este navegador.' : 'This browser cannot save new x1 or x2 HITS.'}</dd>
        </div>
      ) : null}
    </dl>
  )
}
