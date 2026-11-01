'use client'

import { Lock } from 'lucide-react'

import { useLanguage } from '@/components/language-provider'
import type { LockedItem } from '@/lib/dashboard-permissions'
import { CATEGORIES, CATEGORY_IDS, SPEEDS, SPEED_OPTIONS } from '@/lib/simulation'
import type { CategoryId, SpeedMultiplier } from '@/lib/types'
import { cn } from '@/lib/utils'

interface NetworkPowerStripProps {
  allowedCategories: CategoryId[]
  activeCategories: CategoryId[]
  allowedSpeeds: SpeedMultiplier[]
  speed: SpeedMultiplier
  onToggleCategory: (id: CategoryId) => void
  onSpeedChange: (speed: SpeedMultiplier) => void
  onRequestLocked: (item: LockedItem) => void
}

const CHIP_BASE =
  'flex min-h-10 min-w-0 items-center justify-center rounded-lg border px-1 text-xs font-bold tracking-wider transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold'
const CHIP_ON = 'border-gold/80 bg-gold/20 text-gold shadow-[0_0_12px_-6px_var(--bullion-gold)]'
const CHIP_OFF = 'border-white/10 text-dim hover:border-white/25 hover:text-ink'
const CHIP_LOCKED =
  'flex-col gap-0.5 border-dashed border-gold/25 bg-gold/[0.03] leading-none text-dim/80 hover:border-gold/50 hover:text-ink'

function Row({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-14 shrink-0 text-[9px] uppercase tracking-[0.16em] text-dim">{label}</span>
      <div className="grid min-w-0 flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${Math.max(count, 1)}, minmax(0, 1fr))` }}>
        {children}
      </div>
    </div>
  )
}

/** The single always-visible control for networks and powers (mobile only). Locked options request access. */
export function NetworkPowerStrip({
  allowedCategories,
  activeCategories,
  allowedSpeeds,
  speed,
  onToggleCategory,
  onSpeedChange,
  onRequestLocked,
}: NetworkPowerStripProps) {
  const { lang } = useLanguage()
  const es = lang === 'es'

  return (
    <section aria-label={es ? 'Redes y potencias' : 'Networks and powers'} className="flex flex-col gap-1.5 border-b border-white/[0.07] pb-2.5 sm:hidden">
      <div role="group" aria-label={es ? 'Redes' : 'Networks'}>
        <Row label={es ? 'Redes' : 'Networks'} count={CATEGORY_IDS.length}>
          {CATEGORY_IDS.map((id) => {
            if (!allowedCategories.includes(id)) {
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onRequestLocked({ kind: 'network', id })}
                  aria-label={`${CATEGORIES[id].name} ${es ? 'bloqueada. Solicitar compra' : 'locked. Request access'}`}
                  className={cn(CHIP_BASE, CHIP_LOCKED)}
                >
                  <Lock className="size-2.5 text-gold/80" aria-hidden="true" />
                  {id}
                </button>
              )
            }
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

      <div role="radiogroup" aria-label={es ? 'Potencia del proceso' : 'Process power'}>
        <Row label={es ? 'Potencia' : 'Power'} count={SPEED_OPTIONS.length}>
          {SPEED_OPTIONS.map((option) => {
            if (!allowedSpeeds.includes(option)) {
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onRequestLocked({ kind: 'power', id: option })}
                  aria-label={`${es ? 'Potencia' : 'Power'} ${SPEEDS[option].label} ${es ? 'bloqueada. Solicitar compra' : 'locked. Request access'}`}
                  className={cn(CHIP_BASE, CHIP_LOCKED)}
                >
                  <Lock className="size-2.5 text-gold/80" aria-hidden="true" />
                  {SPEEDS[option].label}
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
                onClick={() => onSpeedChange(option)}
                className={cn(CHIP_BASE, selected ? CHIP_ON : CHIP_OFF)}
              >
                {SPEEDS[option].label}
              </button>
            )
          })}
        </Row>
      </div>
    </section>
  )
}
