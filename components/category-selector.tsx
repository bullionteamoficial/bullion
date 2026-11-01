'use client'

import { Lock } from 'lucide-react'

import { useLanguage } from '@/components/language-provider'
import { CATEGORIES, CATEGORY_IDS } from '@/lib/simulation'
import type { LockedItem } from '@/lib/dashboard-permissions'
import type { CategoryId } from '@/lib/types'
import { cn } from '@/lib/utils'

interface CategorySelectorProps {
  active: CategoryId[]
  allowed: CategoryId[]
  onToggle: (id: CategoryId) => void
  onRequestLocked: (item: LockedItem) => void
}

export function CategorySelector({ active, allowed, onToggle, onRequestLocked }: CategorySelectorProps) {
  const { lang } = useLanguage()
  return (
    <div role="group" aria-label={lang === 'es' ? 'Categorías de HITS' : 'HIT categories'} className="grid grid-cols-6 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
      {CATEGORY_IDS.map((id) => {
        const def = CATEGORIES[id]
        const isAllowed = allowed.includes(id)
        const isActive = isAllowed && active.includes(id)

        if (!isAllowed) {
          return (
            <button
              key={id}
              type="button"
              onClick={() => onRequestLocked({ kind: 'network', id })}
              aria-label={`${def.name} ${lang === 'es' ? 'bloqueada. Solicitar compra' : 'locked. Request access'}`}
              title={`${def.name} · ${lang === 'es' ? 'No incluida en tu licencia. Toca para solicitarla.' : 'Not included in your license. Tap to request it.'}`}
              className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-gold/25 bg-gold/[0.03] px-1 text-[11px] font-bold tracking-widest text-dim/80 transition-colors hover:border-gold/50 hover:bg-gold/[0.06] hover:text-ink sm:min-w-[4.25rem] sm:flex-none sm:flex-row sm:gap-2 sm:px-3 sm:text-xs"
            >
              <Lock className="size-3 text-gold/80" aria-hidden="true" />
              {id}
            </button>
          )
        }

        return (
          <button
            key={id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onToggle(id)}
            title={`${def.name} · ${def.tag}`}
            className={cn(
              'flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg border px-1 text-[11px] font-bold tracking-widest transition-all duration-200 sm:min-w-[4.25rem] sm:flex-none sm:flex-row sm:gap-2 sm:px-3 sm:text-xs',
              isActive
                ? 'text-ink'
                : 'border-white/10 bg-white/[0.025] text-dim hover:border-white/25 hover:bg-white/[0.04] hover:text-ink',
            )}
            style={
              isActive
                ? {
                    borderColor: `color-mix(in oklab, ${def.colorVar} 65%, transparent)`,
                    background: `color-mix(in oklab, ${def.colorVar} 14%, transparent)`,
                    boxShadow: `0 0 14px -8px ${def.colorVar}`,
                  }
                : undefined
            }
          >
            <span
              className="size-2 rounded-full"
              style={{
                background: isActive ? def.colorVar : '#475569',
                boxShadow: isActive ? `0 0 8px ${def.colorVar}` : undefined,
              }}
              aria-hidden="true"
            />
            {id}
          </button>
        )
      })}
    </div>
  )
}
