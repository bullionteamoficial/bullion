import { SPEEDS, SPEED_OPTIONS } from '@/lib/simulation'
import type { SpeedMultiplier } from '@/lib/types'
import { cn } from '@/lib/utils'

interface SpeedSelectorProps {
  speed: SpeedMultiplier
  onChange: (speed: SpeedMultiplier) => void
}

export function SpeedSelector({ speed, onChange }: SpeedSelectorProps) {
  return (
    <div role="radiogroup" aria-label="Potencia del proceso" className="flex flex-wrap gap-2">
      {SPEED_OPTIONS.map((option) => {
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
