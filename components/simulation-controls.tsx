import { Pause, Play, RotateCcw } from 'lucide-react'

import { NeonButton } from '@/components/neon-button'
import type { SimulationStatus } from '@/lib/types'

interface SimulationControlsProps {
  status: SimulationStatus
  canReset: boolean
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
}

export function SimulationControls({
  status,
  canReset,
  onStart,
  onPause,
  onResume,
  onReset,
}: SimulationControlsProps) {
  const isPaused = status === 'paused'

  return (
    <nav
      aria-label="Controles del proceso"
      className="dashboard-controls fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-void/90 backdrop-blur-xl"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-3 gap-2 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:gap-3 sm:px-6 sm:pt-3 sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <NeonButton tone="green" size="lg" disabled={status !== 'idle'} onClick={onStart}>
          <Play className="size-4" aria-hidden="true" />
          <span>Iniciar</span>
        </NeonButton>
        {isPaused ? (
          <NeonButton tone="cyan" size="lg" onClick={onResume}>
            <Play className="size-4" aria-hidden="true" />
            <span>Reanudar</span>
          </NeonButton>
        ) : (
          <NeonButton tone="amber" size="lg" disabled={status !== 'running'} onClick={onPause}>
            <Pause className="size-4" aria-hidden="true" />
            <span>Pausar</span>
          </NeonButton>
        )}
        <NeonButton tone="red" size="lg" disabled={!canReset} onClick={onReset}>
          <RotateCcw className="size-4" aria-hidden="true" />
          <span>Reiniciar</span>
        </NeonButton>
      </div>
    </nav>
  )
}
