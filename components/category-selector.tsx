import { CATEGORIES, CATEGORY_IDS } from '@/lib/simulation'
import type { CategoryId } from '@/lib/types'
import { cn } from '@/lib/utils'

interface CategorySelectorProps {
  active: CategoryId[]
  onToggle: (id: CategoryId) => void
}

export function CategorySelector({ active, onToggle }: CategorySelectorProps) {
  return (
    <div role="group" aria-label="Categorías de eventos" className="flex flex-wrap gap-2">
      {CATEGORY_IDS.map((id) => {
        const def = CATEGORIES[id]
        const isActive = active.includes(id)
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
