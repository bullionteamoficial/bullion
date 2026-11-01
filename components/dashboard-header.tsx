'use client'

import Link from 'next/link'
import { Hexagon, LogOut, Settings, ShieldCheck, User, Volume2, VolumeX } from 'lucide-react'

import { useLanguage } from '@/components/language-provider'
import { CategorySelector } from '@/components/category-selector'
import { NeonButton } from '@/components/neon-button'
import { SpeedSelector } from '@/components/speed-selector'
import { STATUS_COLOR, STATUS_COPY } from '@/components/mining-core'
import { UserMenu } from '@/components/user-menu'
import type { LockedItem, Permissions } from '@/lib/dashboard-permissions'
import type { CategoryId, SimulationStatus, SpeedMultiplier } from '@/lib/types'
import { cn } from '@/lib/utils'

interface DashboardHeaderProps {
  status: SimulationStatus
  permissions: Permissions
  onRequestLocked: (item: LockedItem) => void
  username: string
  isAdmin?: boolean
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
  status,
  permissions,
  onRequestLocked,
  username,
  isAdmin = false,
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
  const { lang } = useLanguage()
  const copy = lang === 'es'
    ? { disableSound: 'Desactivar sonido', enableSound: 'Activar sonido', sound: 'SONIDO', settings: 'Configuración', admin: 'Panel Administrador', logout: 'Salir', categories: 'Categorías', power: 'Potencia', online: 'SISTEMA ONLINE' }
    : { disableSound: 'Disable sound', enableSound: 'Enable sound', sound: 'SOUND', settings: 'Settings', admin: 'Admin Panel', logout: 'Log out', categories: 'Categories', power: 'Power', online: 'SYSTEM ONLINE' }
  const statusCopy = lang === 'es'
    ? { running: 'EN LÍNEA', paused: 'PAUSADO', idle: 'EN ESPERA' }
    : STATUS_COPY
  return (
    <>
    <header className="animate-enter relative z-30 flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#101014]/85 px-3 py-2.5 shadow-[0_10px_30px_-24px_rgba(214,175,98,0.35)] backdrop-blur-lg sm:hidden">
      <div className="flex min-w-0 items-center gap-2">
        <Hexagon className="size-5 shrink-0 text-neon-cyan" aria-hidden="true" />
        <h1 className="font-display text-lg font-black leading-none tracking-[0.14em] text-neon-cyan">BULLION</h1>
      </div>
      <div className="flex shrink-0 items-center">
        <p
          role="status"
          className="flex min-h-11 items-center gap-2 pr-2 text-[11px] font-bold tracking-[0.16em]"
          style={{ color: STATUS_COLOR[status] }}
        >
          <span
            className="led"
            data-pulse={status === 'running'}
            style={{ ['--led-color' as string]: STATUS_COLOR[status] }}
            aria-hidden="true"
          />
          <span className="hidden min-[360px]:inline">{statusCopy[status]}</span>
        </p>
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? copy.disableSound : copy.enableSound}
          className={cn(
            'flex size-11 items-center justify-center rounded-md transition-colors',
            soundEnabled ? 'text-neon-cyan' : 'text-dim hover:text-ink',
          )}
        >
          {soundEnabled ? (
            <Volume2 className="size-4" aria-hidden="true" />
          ) : (
            <VolumeX className="size-4" aria-hidden="true" />
          )}
        </button>
        <UserMenu username={username} isAdmin={isAdmin} onOpenSettings={onOpenSettings} onLogout={onLogout} />
      </div>
    </header>

    <header className="dashboard-card glass-panel animate-enter z-30 hidden p-3 sm:block sm:p-5 lg:p-6">
      <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-stretch sm:justify-start sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-neon-cyan/40 bg-neon-cyan/10 sm:size-12 sm:shadow-[0_0_24px_-6px_var(--bullion-cyan)]">
            <Hexagon className="size-5 text-neon-cyan sm:size-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-xl font-black leading-none tracking-[0.12em] text-neon-cyan text-glow sm:text-3xl">
              BULLION
            </h1>
            <p className="mt-1 truncate text-[9px] uppercase tracking-[0.22em] text-dim sm:text-xs sm:tracking-[0.3em]">
              Digital Activity Lab
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:flex-wrap">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? copy.disableSound : copy.enableSound}
            className={cn(
              'flex size-11 items-center justify-center gap-2 rounded-md border text-xs font-bold tracking-widest transition-all sm:size-auto sm:min-h-11 sm:px-3',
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
            <span className="hidden sm:inline">{copy.sound} {soundEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <div className="hidden min-h-11 min-w-0 items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-3 text-xs sm:flex">
            <User className="size-4 shrink-0 text-neon-cyan" aria-hidden="true" />
            <span className="max-w-[10rem] truncate font-semibold text-ink">{username}</span>
          </div>

          <NeonButton
            tone="ghost"
            size="sm"
            onClick={onOpenSettings}
            aria-label={copy.settings}
            className="hidden px-3 sm:inline-flex"
          >
            <Settings className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.settings}</span>
          </NeonButton>
          {isAdmin ? (
            <Link
              href="/admin"
              aria-label={copy.admin}
              className="hidden min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-dim transition-colors hover:border-gold/50 hover:text-gold sm:inline-flex sm:min-h-9"
            >
              <ShieldCheck className="size-4" aria-hidden="true" />
              Admin
            </Link>
          ) : null}
          <NeonButton tone="red" size="sm" onClick={onLogout} className="hidden sm:inline-flex">
            <LogOut className="size-4" aria-hidden="true" />
            {copy.logout}
          </NeonButton>
        </div>
      </div>

      <div className="mt-3 grid gap-3 border-t border-white/[0.08] pt-3 sm:mt-6 sm:gap-5 sm:pt-5 xl:grid-cols-[auto_1fr_auto] xl:items-end">
        <div className="hidden sm:block">
          <p className="text-[10px] uppercase tracking-widest text-dim">Total HITS</p>
          <p
            key={totalEvents}
            className="animate-value-flash font-display text-2xl font-bold tabular-nums text-ink"
          >
            {totalEvents.toLocaleString('en-US')}
          </p>
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          <p className="text-[10px] uppercase tracking-widest text-dim">{copy.categories}</p>
          <CategorySelector
            active={activeCategories}
            allowed={permissions.categories}
            onToggle={onToggleCategory}
            onRequestLocked={onRequestLocked}
          />
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] uppercase tracking-widest text-dim">{copy.power}</p>
            <span className="flex items-center gap-1 rounded border border-neon-purple/40 bg-neon-purple/10 px-2 py-0.5 text-[9px] font-bold tracking-[0.18em] text-[#c27bff]">
              <ShieldCheck className="size-3" aria-hidden="true" />
              {copy.online}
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
    </>
  )
}
