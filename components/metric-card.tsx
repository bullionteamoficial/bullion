import type { LucideIcon } from 'lucide-react'

import { ACCENT_PANEL, ACCENT_TEXT, cn } from '@/lib/utils'
import type { Accent } from '@/lib/types'

export type LedState = 'off' | 'green' | 'amber'

interface MetricCardProps {
  label: string
  value: string
  hint: string
  icon: LucideIcon
  accent: Accent
  led?: LedState
  index?: number
  className?: string
}

const LED_COLOR: Record<LedState, string> = {
  off: '#475569',
  green: 'var(--bullion-green)',
  amber: 'var(--bullion-amber)',
}

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  accent,
  led,
  index = 0,
  className,
}: MetricCardProps) {
  return (
    <article
      className={cn('dashboard-card glass-panel hover-lift animate-enter p-4 sm:p-5', ACCENT_PANEL[accent], className)}
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <header className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-dim">
          <Icon className={cn('size-3.5', ACCENT_TEXT[accent])} aria-hidden="true" />
          {label}
        </h3>
        {led ? (
          <span
            className="led"
            data-pulse={led === 'green'}
            style={{ ['--led-color' as string]: LED_COLOR[led] }}
            aria-hidden="true"
          />
        ) : null}
      </header>
      <p
        key={value}
        className={cn(
          'animate-value-flash mt-4 truncate font-display text-[1.65rem] font-bold leading-none tabular-nums sm:text-2xl',
          ACCENT_TEXT[accent],
          'text-glow',
        )}
      >
        {value}
      </p>
      <p className="mt-1 truncate text-[10px] uppercase tracking-widest text-dim">{hint}</p>
    </article>
  )
}
