'use client'

import { Activity, Eye } from 'lucide-react'

import { useLanguage } from '@/components/language-provider'
import { NeonButton } from '@/components/neon-button'
import { CATEGORIES } from '@/lib/simulation'
import type { CategoryId, SimulationStatus } from '@/lib/types'
import { maskId } from '@/lib/utils'

interface ActivityMonitorProps {
  activeCategories: CategoryId[]
  monitorIds: Record<CategoryId, string>
  counts: Record<CategoryId, number>
  status: SimulationStatus
  onShowDetails: () => void
}

export function ActivityMonitor({
  activeCategories,
  monitorIds,
  counts,
  status,
  onShowDetails,
}: ActivityMonitorProps) {
  const { lang } = useLanguage()
  const ledColor =
    status === 'running'
      ? 'var(--bullion-green)'
      : status === 'paused'
        ? 'var(--bullion-amber)'
        : '#475569'

  return (
    <section
      aria-labelledby="monitor-title"
      className="dashboard-card glass-panel animate-enter flex flex-col [--panel-accent:var(--bullion-cyan)]"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-white/[0.015] px-3 py-2.5 sm:px-4 sm:py-3.5">
        <h2
          id="monitor-title"
          className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-neon-cyan"
        >
          <Activity className="size-4" aria-hidden="true" />
          {lang === 'es' ? 'MONITOR DE HITS' : 'HIT MONITOR'}
        </h2>
        <NeonButton tone="cyan" size="sm" onClick={onShowDetails}>
          <Eye className="size-3.5" aria-hidden="true" />
          {lang === 'es' ? 'Detalles' : 'Details'}
        </NeonButton>
      </header>

      <ul className="divide-y divide-white/5">
        {activeCategories.map((id) => {
          const def = CATEGORIES[id]
          return (
            <li
              key={id}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-0.5 px-3 py-2 transition-colors duration-300 hover:bg-white/[0.025] sm:grid-cols-[5rem_1fr_auto_auto] sm:gap-y-1 sm:px-4 sm:py-3"
              style={{ ['--cat' as string]: def.colorVar }}
            >
              <span
                className="min-w-[3.25rem] rounded-md border px-2 py-1 text-center text-[11px] font-bold tracking-widest transition-shadow duration-500 max-sm:row-span-2 sm:min-w-0 sm:px-2.5 sm:py-1.5 sm:text-xs"
                style={{
                  color: def.colorVar,
                  borderColor: `color-mix(in oklab, ${def.colorVar} 40%, transparent)`,
                  background: `color-mix(in oklab, ${def.colorVar} 10%, transparent)`,
                  boxShadow:
                    status === 'running'
                      ? `0 0 14px -5px ${def.colorVar}`
                      : '0 0 0 0 transparent',
                }}
              >
                {id}
              </span>
              <span
                key={monitorIds[id]}
                className="animate-value-flash min-w-0 truncate text-sm tabular-nums text-ink"
              >
                {maskId(monitorIds[id])}
              </span>
              <span className="truncate text-[10px] uppercase tracking-widest tabular-nums text-dim max-sm:col-span-2 max-sm:col-start-2 max-sm:row-start-2 sm:block">
                {def.tag} · {counts[id]} HITS
              </span>
              <span
                className="led max-sm:col-start-3 max-sm:row-start-1"
                data-pulse={status === 'running'}
                style={{ ['--led-color' as string]: ledColor }}
                aria-hidden="true"
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
