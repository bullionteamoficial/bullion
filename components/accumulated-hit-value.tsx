'use client'

import { TrendingUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { useLanguage } from '@/components/language-provider'
import { formatUsd } from '@/lib/utils'

interface AccumulatedHitValueProps {
  value: number
  validHits: number
  latestEventId?: string
}

const VALUE_ANIMATION_MS = 900

export function AccumulatedHitValue({ value, validHits, latestEventId }: AccumulatedHitValueProps) {
  const { lang } = useLanguage()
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

  return (
    <section
      aria-labelledby="accumulated-value-title"
      className="dashboard-value-spotlight dashboard-card glass-panel relative isolate overflow-hidden px-4 py-4 sm:px-5 sm:py-5 lg:flex lg:h-full lg:flex-col lg:justify-center [--panel-accent:var(--bullion-gold)]"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_20%,rgba(227,189,98,0.15),transparent_48%)]" aria-hidden="true" />
      <span key={latestEventId ?? 'initial'} className="animate-total-sheen pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p id="accumulated-value-title" className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold/80 sm:text-[11px]">
            {lang === 'es' ? 'Valor acumulado' : 'Accumulated value'}
          </p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-dim">{lang === 'es' ? 'HITS validados' : 'Validated HITS'}</p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold shadow-[0_0_24px_rgba(227,189,98,0.08)]">
          <TrendingUp className="size-4" aria-hidden="true" />
        </span>
      </div>

      <p
        key={latestEventId ?? 'initial'}
        className="animate-accumulated-value relative mt-4 truncate font-display text-[clamp(2.35rem,11vw,4.75rem)] font-black leading-[0.88] tracking-[-0.055em] tabular-nums text-ink lg:mt-6"
      >
        <span className="gold-metal" aria-hidden="true">{formatUsd(displayedValue)}</span>
        <span className="sr-only" aria-live="polite">{lang === 'es' ? 'Valor acumulado' : 'Accumulated value'} {formatUsd(value)}</span>
      </p>

      <div className="relative mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-3 lg:mt-5">
        <span className="text-[10px] uppercase tracking-[0.16em] text-dim">{lang === 'es' ? 'Confirmados' : 'Confirmed'}</span>
        <span className="font-display text-sm font-bold tabular-nums text-neon-green">{validHits.toLocaleString('en-US')} HITS</span>
      </div>
    </section>
  )
}
