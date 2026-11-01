'use client'

import { Activity, Database, Eye, EyeOff, RefreshCw, Radio } from 'lucide-react'
import { useMemo, useState } from 'react'

import { useLanguage } from '@/components/language-provider'
import { NeonButton } from '@/components/neon-button'
import { generateSampleData, type SampleField } from '@/lib/simulation'
import type { SimulationStatus, SpeedMultiplier } from '@/lib/types'

interface SimulationDataProps {
  status: SimulationStatus
  speed: SpeedMultiplier
  hitCount: number
}

export function SimulationData({ status, speed, hitCount }: SimulationDataProps) {
  const { lang } = useLanguage()
  const [sample, setSample] = useState<SampleField[] | null>(null)
  const active = status === 'running'
  const paused = status === 'paused'
  const nodeState = active ? (lang === 'es' ? 'EN LÍNEA' : 'ONLINE') : paused ? (lang === 'es' ? 'PAUSADO' : 'PAUSED') : (lang === 'es' ? 'EN ESPERA' : 'STANDBY')
  const nodeColor = active ? 'var(--bullion-green)' : paused ? 'var(--bullion-amber)' : 'var(--bullion-purple)'
  const signal = useMemo(() => Math.min(96, 38 + speed * 4 + (hitCount % 13)), [speed, hitCount])

  return (
    <section aria-labelledby="data-title" className="dashboard-card glass-panel animate-enter flex flex-col [--panel-accent:var(--bullion-purple)]">
      <header className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5 sm:px-4 sm:py-3">
        <h2 id="data-title" className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-neon-purple">
          <Database className="size-4" aria-hidden="true" />
          {lang === 'es' ? 'ESTADO DEL NODO' : 'NODE STATUS'}
        </h2>
        <span className="flex items-center gap-2 text-[10px] font-bold tracking-widest" style={{ color: nodeColor }}>
          <span className="relative flex size-2">
            {active && <span className="absolute inline-flex size-full animate-ping rounded-full opacity-75" style={{ background: nodeColor }} />}
            <span className="relative inline-flex size-2 rounded-full" style={{ background: nodeColor, boxShadow: `0 0 12px ${nodeColor}` }} />
          </span>
          {nodeState}
        </span>
      </header>

      <div className="space-y-2.5 p-3 sm:space-y-3 sm:p-4">
        <div className="rounded-lg border border-white/[0.08] bg-black/25 p-3 sm:p-3.5">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-dim">
            <span className="flex items-center gap-2"><Radio className="size-3" style={{ color: nodeColor }} /> {lang === 'es' ? 'Señal del nodo' : 'Node signal'}</span>
            <span style={{ color: nodeColor }}>{active ? `${signal}%` : '—'}</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${active ? signal : paused ? 42 : 12}%`, background: nodeColor, boxShadow: `0 0 10px ${nodeColor}` }} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px] uppercase tracking-wider">
            <div><p className="text-dim">{lang === 'es' ? 'Potencia' : 'Power'}</p><p className="mt-1 font-bold text-ink">{speed === 1 ? '1x' : `x${speed}`}</p></div>
            <div><p className="text-dim">HITS</p><p className="mt-1 font-bold text-ink">{hitCount}</p></div>
            <div><p className="text-dim">{lang === 'es' ? 'Enlace' : 'Link'}</p><p className="mt-1 font-bold" style={{ color: nodeColor }}>{active ? 'SYNC' : 'IDLE'}</p></div>
          </div>
        </div>

        <div className="select-none" onCopy={(event) => event.preventDefault()} onCut={(event) => event.preventDefault()} onContextMenu={(event) => event.preventDefault()}>
          {sample ? (
            <dl className="space-y-1.5">
              {sample.map((field) => <div key={field.label} className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-1.5 text-xs"><dt className="text-dim">{field.label}</dt><dd className="truncate font-semibold tabular-nums text-ink">{field.value}</dd></div>)}
            </dl>
          ) : <p className="py-2 text-center text-sm tracking-[0.25em] text-neon-purple/70" aria-label={lang === 'es' ? 'Datos de nodo ocultos' : 'Hidden node data'}>{'NODE •••• SIGNAL ••••'}</p>}
        </div>
      </div>

      <div className="mt-auto flex flex-wrap gap-2 border-t border-white/10 p-3 sm:p-4">
        {sample ? <><NeonButton tone="ghost" size="sm" onClick={() => setSample(null)}><EyeOff className="size-3.5" aria-hidden="true" />{lang === 'es' ? 'Ocultar' : 'Hide'}</NeonButton><NeonButton tone="ghost" size="sm" onClick={() => setSample(generateSampleData())}><RefreshCw className="size-3.5" aria-hidden="true" />{lang === 'es' ? 'Regenerar' : 'Regenerate'}</NeonButton></> : <NeonButton tone="purple" size="sm" onClick={() => setSample(generateSampleData())}><Eye className="size-3.5" aria-hidden="true" />{lang === 'es' ? 'Detalles' : 'Details'}</NeonButton>}
      </div>
    </section>
  )
}
