'use client'

import { useLanguage } from '@/components/language-provider'
import { formatClock, formatCount } from '@/lib/utils'

interface CompactStatsProps {
  validEvents: number
  activeSeconds: number
}

export function CompactStats({ validEvents, activeSeconds }: CompactStatsProps) {
  const { lang } = useLanguage()
  return (
    <section
      aria-label={lang === 'es' ? 'Resumen' : 'Summary'}
      className="grid grid-cols-2 divide-x divide-white/[0.08] border-y border-white/[0.07] sm:hidden"
    >
      <div className="min-w-0 py-3 pr-4">
        <p className="text-[11px] uppercase tracking-[0.18em] text-dim">{lang === 'es' ? 'HITS válidos' : 'Valid HITS'}</p>
        <p className="mt-1 truncate font-mono text-2xl font-semibold tabular-nums text-ink">
          {formatCount(validEvents)}
        </p>
      </div>
      <div className="min-w-0 py-3 pl-4">
        <p className="text-[11px] uppercase tracking-[0.18em] text-dim">{lang === 'es' ? 'Tiempo activo' : 'Active time'}</p>
        <p className="mt-1 truncate font-mono text-2xl font-semibold tabular-nums text-ink">
          {formatClock(activeSeconds)}
        </p>
      </div>
    </section>
  )
}
