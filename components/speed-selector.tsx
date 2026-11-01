'use client'

import { Lock } from 'lucide-react'

import { useLanguage } from '@/components/language-provider'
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
  const { lang } = useLanguage()
  return (
    <div role="radiogroup" aria-label={lang === 'es' ? 'Potencia del proceso' : 'Process power'} className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
      {SPEED_OPTIONS.map((option) => {
        if (!allowed.includes(option)) {
          return (
            <button
              key={option}
              type="button"
              onClick={() => onRequestLocked({ kind: 'power', id: option })}
              aria-label={`${lang === 'es' ? 'Potencia' : 'Power'} ${SPEEDS[option].label} ${lang === 'es' ? 'bloqueada. Solicitar compra' : 'locked. Request access'}`}
              title={lang === 'es' ? 'No incluida en tu licencia. Toca para solicitarla.' : 'Not included in your license. Tap to request it.'}
              className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-gold/25 bg-gold/[0.03] px-1 text-center leading-tight text-dim/80 transition-colors hover:border-gold/50 hover:bg-gold/[0.06] hover:text-ink sm:flex-none sm:px-3"
            >
              <span className="flex items-center gap-1 text-sm font-bold">
                <Lock className="size-3 text-gold/80" aria-hidden="true" />
                {SPEEDS[option].label}
              </span>
              <span className="text-[8px] tracking-[0.06em] sm:text-[9px] sm:tracking-[0.18em]">{lang === 'es' ? 'BLOQUEADA' : 'LOCKED'}</span>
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
              'flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center rounded-lg border px-1 text-center leading-tight transition-all duration-200 sm:flex-none sm:px-3',
              selected
                ? 'border-neon-cyan/55 bg-neon-cyan/12 text-neon-cyan shadow-[0_0_14px_-8px_var(--bullion-cyan)]'
                : 'border-white/10 bg-white/[0.025] text-dim hover:border-white/25 hover:bg-white/[0.04] hover:text-ink',
            )}
          >
            <span className="text-sm font-bold">{SPEEDS[option].label}</span>
            <span className="text-[8px] tracking-[0.06em] sm:text-[9px] sm:tracking-[0.18em]">{SPEEDS[option].name}</span>
          </button>
        )
      })}
    </div>
  )
}
