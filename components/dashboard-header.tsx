import { Hexagon, LogOut, Settings, ShieldCheck, User, Volume2, VolumeX } from 'lucide-react'

import { CategorySelector } from '@/components/category-selector'
import { NeonButton } from '@/components/neon-button'
import { SpeedSelector } from '@/components/speed-selector'
import type { LockedItem, Permissions } from '@/lib/dashboard-permissions'
import type { CategoryId, SpeedMultiplier } from '@/lib/types'
import { cn } from '@/lib/utils'

interface DashboardHeaderProps {
  permissions: Permissions
  onRequestLocked: (item: LockedItem) => void
  username: string
  soundEnabled: boolean
  totalEvents: number
  activeCategories: CategoryId[]
  speed: SpeedMultiplier
  onToggleSound: () => void
  onToggleCategory: (id: CategoryId) => void
  onSpeedChange: (speed: SpeedMultiplier) => void
  onOpenSettings: () => void
  onLogout: () => void
}

export function DashboardHeader({
  permissions,
  onRequestLocked,
  username,
  soundEnabled,
  totalEvents,
  activeCategories,
  speed,
  onToggleSound,
  onToggleCategory,
  onSpeedChange,
  onOpenSettings,
  onLogout,
}: DashboardHeaderProps) {
  return (
    <header className="dashboard-card glass-panel animate-enter p-4 sm:p-5 lg:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-neon-cyan/40 bg-neon-cyan/10 shadow-[0_0_24px_-6px_var(--bullion-cyan)]">
            <Hexagon className="size-6 text-neon-cyan" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-2xl font-black tracking-[0.12em] text-neon-cyan text-glow sm:text-3xl">
              BULLION
            </h1>
            <p className="text-[10px] uppercase tracking-[0.3em] text-dim sm:text-xs">
              Digital Activity Lab
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Desactivar sonido' : 'Activar sonido'}
            className={cn(
              'flex min-h-11 items-center gap-2 rounded-md border px-3 text-xs font-bold tracking-widest transition-all',
              soundEnabled
                ? 'border-neon-green/50 bg-neon-green/10 text-neon-green'
                : 'border-white/10 bg-white/[0.02] text-dim hover:text-ink',
            )}
          >
            {soundEnabled ? (
              <Volume2 className="size-4" aria-hidden="true" />
            ) : (
              <VolumeX className="size-4" aria-hidden="true" />
            )}
            SONIDO {soundEnabled ? 'ON' : 'OFF'}
          </button>

          <div className="flex min-h-11 min-w-0 items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-3 text-xs">
            <User className="size-4 shrink-0 text-neon-cyan" aria-hidden="true" />
            <span className="max-w-[10rem] truncate font-semibold text-ink">{username}</span>
          </div>

          <NeonButton
            tone="ghost"
            size="sm"
            onClick={onOpenSettings}
            aria-label="Configuración"
            className="px-3"
          >
            <Settings className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Configuración</span>
          </NeonButton>
          <NeonButton tone="red" size="sm" onClick={onLogout}>
            <LogOut className="size-4" aria-hidden="true" />
            Salir
          </NeonButton>
        </div>
      </div>

      <div className="mt-6 grid gap-5 border-t border-white/[0.08] pt-5 xl:grid-cols-[auto_1fr_auto] xl:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-dim">Total HITS</p>
          <p
            key={totalEvents}
            className="animate-value-flash font-display text-2xl font-bold tabular-nums text-ink"
          >
            {totalEvents.toLocaleString('en-US')}
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-widest text-dim">Categorías</p>
          <CategorySelector
            active={activeCategories}
            allowed={permissions.categories}
            onToggle={onToggleCategory}
            onRequestLocked={onRequestLocked}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] uppercase tracking-widest text-dim">Potencia</p>
            <span className="flex items-center gap-1 rounded border border-neon-purple/40 bg-neon-purple/10 px-2 py-0.5 text-[9px] font-bold tracking-[0.18em] text-[#c27bff]">
              <ShieldCheck className="size-3" aria-hidden="true" />
              SYSTEM ONLINE
            </span>
          </div>
          <SpeedSelector
            speed={speed}
            allowed={permissions.speeds}
            onChange={onSpeedChange}
            onRequestLocked={onRequestLocked}
          />
        </div>
      </div>
    </header>
  )
}
