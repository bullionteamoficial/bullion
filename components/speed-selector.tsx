import { Lock } from 'lucide-react'

import { SPEEDS, SPEED_OPTIONS } from '@/lib/simulation'
import type { LockedItem } from '@/lib/dashboard-permissions'
import type { SpeedMultiplier } from '@/lib/types'
import { cn } from '@/lib/utils'

interface SpeedSelectorProps {
  speed: SpeedMultiplier
  allowed: SpeedMultiplier[]
  onChange: (speed: SpeedMultiplier) => void
  onRequestLocked: (item: LockedItem) => void
}

export function SpeedSelector({ speed, allowed, onChange, onRequestLocked }: SpeedSelectorProps) {
  return (
    <div role="radiogroup" aria-label="Potencia del proceso" className="flex flex-wrap gap-2">
      {SPEED_OPTIONS.map((option) => {
        if (!allowed.includes(option)) {
          return (
            <button
              key={option}
              type="button"
              onClick={() => onRequestLocked({ kind: 'power', id: option })}
              aria-label={`Potencia ${SPEEDS[option].label} bloqueada. Solicitar compra`}
              title="No incluida en tu licencia. Toca para solicitarla."
              className="flex min-h-11 flex-1 flex-col items-center justify-center rounded-md border border-dashed border-white/15 bg-white/[0.01] px-3 text-center leading-tight text-dim/70 transition-colors hover:border-white/30 hover:text-ink sm:flex-none"
            >
              <span className="flex items-center gap-1 text-sm font-bold">
                <Lock className="size-3" aria-hidden="true" />
                {SPEEDS[option].label}
              </span>
              <span className="text-[9px] tracking-[0.18em]">BLOQUEADA</span>
            </button>
          )
        }
        const selected = option === speed
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option)}
            className={cn(
              'flex min-h-11 flex-1 flex-col items-center justify-center rounded-md border px-3 text-center leading-tight transition-all duration-200 sm:flex-none',
              selected
                ? 'border-neon-cyan/60 bg-neon-cyan/15 text-neon-cyan shadow-[0_0_18px_-6px_var(--bullion-cyan)]'
                : 'border-white/10 bg-white/[0.02] text-dim hover:border-white/25 hover:text-ink',
            )}
          >
            <span className="text-sm font-bold">{SPEEDS[option].label}</span>
            <span className="text-[9px] tracking-[0.18em]">{SPEEDS[option].name}</span>
          </button>
        )
      })}
    </div>
  )
}
