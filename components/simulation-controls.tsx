'use client'

import { Pause, Play, RotateCcw } from 'lucide-react'

import { useLanguage } from '@/components/language-provider'
import { NeonButton } from '@/components/neon-button'
import type { SimulationStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

interface SimulationControlsProps {
  status: SimulationStatus
  canReset: boolean
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
}

const SEGMENT_BASE =
  'flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl text-xs font-semibold uppercase tracking-[0.12em] transition-colors active:scale-[0.98] disabled:cursor-not-allowed'
const SEGMENT_PRIMARY = 'bg-neon-cyan text-void'
const SEGMENT_OFF = 'text-dim/45'

export function SimulationControls({
  status,
  canReset,
  onStart,
  onPause,
  onResume,
  onReset,
}: SimulationControlsProps) {
  const isPaused = status === 'paused'
  const { lang } = useLanguage()
  const labels = lang === 'es'
    ? { controls: 'Controles del proceso', start: 'Iniciar', resume: 'Reanudar', pause: 'Pausar', reset: 'Reiniciar' }
    : { controls: 'Process controls', start: 'Start', resume: 'Resume', pause: 'Pause', reset: 'Reset' }

  return (
    <>
      <nav
        aria-label={labels.controls}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-void via-void/90 to-transparent px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-6 sm:hidden"
      >
        <div className="pointer-events-auto mx-auto flex max-w-md items-stretch gap-1 rounded-2xl border border-white/10 bg-[#0d0d10] p-1">
          <button
            type="button"
            disabled={status !== 'idle'}
            onClick={onStart}
            className={cn(SEGMENT_BASE, status === 'idle' ? SEGMENT_PRIMARY : SEGMENT_OFF)}
          >
            <Play className="size-4" aria-hidden="true" />
            <span>{labels.start}</span>
          </button>
          {isPaused ? (
            <button type="button" onClick={onResume} className={cn(SEGMENT_BASE, SEGMENT_PRIMARY)}>
              <Play className="size-4" aria-hidden="true" />
              <span>{labels.resume}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={status !== 'running'}
              onClick={onPause}
              className={cn(SEGMENT_BASE, status === 'running' ? 'bg-neon-amber/15 text-neon-amber' : SEGMENT_OFF)}
            >
              <Pause className="size-4" aria-hidden="true" />
              <span>{labels.pause}</span>
            </button>
          )}
          <button
            type="button"
            disabled={!canReset}
            onClick={onReset}
            className={cn(SEGMENT_BASE, canReset ? 'text-dim hover:text-neon-red' : SEGMENT_OFF)}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>{labels.reset}</span>
          </button>
        </div>
      </nav>

      <nav
        aria-label={labels.controls}
        className="dashboard-controls fixed inset-x-0 bottom-0 z-40 hidden border-t border-white/[0.08] bg-void/90 backdrop-blur-xl sm:block"
      >
        <div className="mx-auto grid max-w-[1400px] grid-cols-3 gap-2 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:gap-3 sm:px-6 sm:pt-3 sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <NeonButton tone="green" size="lg" disabled={status !== 'idle'} onClick={onStart}>
            <Play className="size-4" aria-hidden="true" />
            <span>{labels.start}</span>
          </NeonButton>
          {isPaused ? (
            <NeonButton tone="cyan" size="lg" onClick={onResume}>
              <Play className="size-4" aria-hidden="true" />
              <span>{labels.resume}</span>
            </NeonButton>
          ) : (
            <NeonButton tone="amber" size="lg" disabled={status !== 'running'} onClick={onPause}>
              <Pause className="size-4" aria-hidden="true" />
              <span>{labels.pause}</span>
            </NeonButton>
          )}
          <NeonButton tone="red" size="lg" disabled={!canReset} onClick={onReset}>
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>{labels.reset}</span>
          </NeonButton>
        </div>
      </nav>
    </>
  )
}
