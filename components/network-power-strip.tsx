'use client'

import { useLanguage } from '@/components/language-provider'
import { CATEGORIES } from '@/lib/simulation'
import type { CategoryId, SpeedMultiplier } from '@/lib/types'
import { SPEEDS } from '@/lib/simulation'
import { cn } from '@/lib/utils'

interface NetworkPowerStripProps {
  allowedCategories: CategoryId[]
  activeCategories: CategoryId[]
  allowedSpeeds: SpeedMultiplier[]
  speed: SpeedMultiplier
  onToggleCategory: (id: CategoryId) => void
  onSpeedChange: (speed: SpeedMultiplier) => void
}

const CHIP_BASE =
  'flex min-h-10 min-w-0 items-center justify-center rounded-lg border px-1 text-[11px] font-bold tracking-wider transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold'
const CHIP_ON = 'border-gold/55 bg-gold/10 text-ink'
const CHIP_OFF = 'border-white/10 text-dim hover:border-white/25 hover:text-ink'

function Row({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-14 shrink-0 text-[9px] uppercase tracking-[0.16em] text-dim">{label}</span>
      <div className="grid min-w-0 flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${Math.max(count, 1)}, minmax(0, 1fr))` }}>
        {children}
      </div>
    </div>
  )
}

/** Always-visible, compact state of the enabled networks and powers (mobile only). */
export function NetworkPowerStrip({
  allowedCategories,
  activeCategories,
  allowedSpeeds,
  speed,
  onToggleCategory,
  onSpeedChange,
}: NetworkPowerStripProps) {
  const { lang } = useLanguage()
  if (allowedCategories.length === 0 && allowedSpeeds.length === 0) return null

  return (
    <section aria-label={lang === 'es' ? 'Redes y potencias' : 'Networks and powers'} className="flex flex-col gap-2 border-b border-white/[0.07] pb-3 sm:hidden">
      {allowedCategories.length > 0 ? (
        <div role="group" aria-label={lang === 'es' ? 'Redes habilitadas' : 'Enabled networks'}>
          <Row label={lang === 'es' ? 'Redes' : 'Networks'} count={allowedCategories.length}>
            {allowedCategories.map((id) => {
              const active = activeCategories.includes(id)
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleCategory(id)}
                  title={CATEGORIES[id].name}
                  className={cn(CHIP_BASE, active ? CHIP_ON : CHIP_OFF)}
                >
                  {id}
                </button>
              )
            })}
          </Row>
        </div>
      ) : null}

      {allowedSpeeds.length > 0 ? (
        <div role="radiogroup" aria-label={lang === 'es' ? 'Potencia del proceso' : 'Process power'}>
          <Row label={lang === 'es' ? 'Potencia' : 'Power'} count={allowedSpeeds.length}>
            {allowedSpeeds.map((option) => {
              const selected = option === speed
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSpeedChange(option)}
                  className={cn(CHIP_BASE, selected ? CHIP_ON : CHIP_OFF)}
                >
                  {SPEEDS[option].label}
                </button>
              )
            })}
          </Row>
        </div>
      ) : null}
    </section>
  )
}
