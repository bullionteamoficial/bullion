import { Lock } from 'lucide-react'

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
  return (
    <div role="group" aria-label="Categorías de HITS" className="flex flex-wrap gap-2">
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
              aria-label={`${def.name} bloqueada. Solicitar compra`}
              title={`${def.name} · No incluida en tu licencia. Toca para solicitarla.`}
              className="flex min-h-11 min-w-[4.25rem] flex-1 items-center justify-center gap-2 rounded-md border border-dashed border-white/15 bg-white/[0.01] px-3 text-xs font-bold tracking-widest text-dim/70 transition-colors hover:border-white/30 hover:text-ink sm:flex-none"
            >
              <Lock className="size-3" aria-hidden="true" />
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
              'flex min-h-11 min-w-[4.25rem] flex-1 items-center justify-center gap-2 rounded-md border px-3 text-xs font-bold tracking-widest transition-all duration-200 sm:flex-none',
              isActive
                ? 'text-ink'
                : 'border-white/10 bg-white/[0.02] text-dim hover:border-white/25 hover:text-ink',
            )}
            style={
              isActive
                ? {
                    borderColor: `color-mix(in oklab, ${def.colorVar} 65%, transparent)`,
                    background: `color-mix(in oklab, ${def.colorVar} 14%, transparent)`,
                    boxShadow: `0 0 18px -6px ${def.colorVar}`,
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
