'use client'

import { Activity, CheckCircle2, Clock, Gauge } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'

import { ActivityMonitor } from '@/components/activity-monitor'
import { DashboardHeader } from '@/components/dashboard-header'
import { EventDetailModal } from '@/components/event-detail-modal'
import { EventHistory } from '@/components/event-history'
import { MetricCard, type LedState } from '@/components/metric-card'
import { Modal } from '@/components/modal'
import { NeonButton } from '@/components/neon-button'
import { SettingsModal } from '@/components/settings-modal'
import { SimulationControls } from '@/components/simulation-controls'
import { SimulationData } from '@/components/simulation-data'
import { TerminalPanel } from '@/components/terminal-panel'
import { ToastNotification } from '@/components/toast-notification'
import { Waveform } from '@/components/waveform'
import { REQUEST_NOTICES, UpgradeRequestModal } from '@/components/upgrade-request-modal'
import { useSimulation } from '@/hooks/use-simulation'
import { ALL_PERMISSIONS, permissionsFromAccess, type LockedItem } from '@/lib/dashboard-permissions'
import { buildCsvExport, buildJsonExport, downloadTextFile } from '@/lib/export'
import { MAX_EVENTS_PERSISTED } from '@/lib/simulation'
import { cn, formatClock, formatCount } from '@/lib/utils'

export interface DashboardAccess {
  networks: string[]
  powers: number[]
  license_expires_at?: string | null
  request_status?: 'pending' | 'approved' | 'rejected' | null
  show_history: boolean
  allow_export: boolean
  show_terminal: boolean
}

interface DashboardProps {
  username: string
  access?: DashboardAccess
  requestNotice?: string
  onLogout: () => void
  onClearData: () => void
}

function formatExpiry(value: string | null | undefined) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function Dashboard({ username, access, requestNotice, onLogout, onClearData }: DashboardProps) {
  const showTerminal = access?.show_terminal ?? true
  const showHistory = access?.show_history ?? true
  const allowExport = access?.allow_export ?? true
  const permissions = useMemo(
    () => (access ? permissionsFromAccess(access) : ALL_PERMISSIONS),
    [access],
  )
  const sim = useSimulation(permissions)
  const { state } = sim
  const [detailId, setDetailId] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [lockedItem, setLockedItem] = useState<LockedItem | null>(null)
  const notice = requestNotice ? REQUEST_NOTICES[requestNotice] : undefined
  const expiry = formatExpiry(access?.license_expires_at)

  const detailEvent = useMemo(
    () => (detailId ? (state.events.find((e) => e.id === detailId) ?? null) : null),
    [detailId, state.events],
  )

  const showLatestDetails = useCallback(() => {
    if (state.events[0]) setDetailId(state.events[0].id)
  }, [state.events])

  const exportJson = useCallback(() => {
    downloadTextFile('bullion-events.json', buildJsonExport(state.events), 'application/json')
  }, [state.events])

  const exportCsv = useCallback(() => {
    downloadTextFile('bullion-events.csv', buildCsvExport(state.events), 'text/csv')
  }, [state.events])

  const hasActivity = state.totalEvents > 0 || state.status !== 'idle'
  const led: LedState =
    state.status === 'running' ? 'green' : state.status === 'paused' ? 'amber' : 'off'
  const validRatio =
    state.totalEvents > 0 ? Math.round((state.validEvents / state.totalEvents) * 100) : 0

  return (
    <>
      <ToastNotification toast={state.toast} />

      <main className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-32 sm:gap-5 sm:px-6 sm:pt-6">
        {notice ? (
          <p
            role="status"
            className={cn(
              'rounded-md border px-4 py-3 text-xs leading-relaxed',
              notice.tone === 'ok'
                ? 'border-neon-green/40 bg-neon-green/10 text-neon-green'
                : 'border-neon-amber/40 bg-neon-amber/10 text-neon-amber',
            )}
          >
            {notice.text}
          </p>
        ) : null}

        <DashboardHeader
          permissions={permissions}
          onRequestLocked={setLockedItem}
          username={username}
          soundEnabled={state.soundEnabled}
          totalEvents={state.totalEvents}
          activeCategories={state.activeCategories}
          speed={state.speed}
          onToggleSound={() => sim.setSoundEnabled(!state.soundEnabled)}
          onToggleCategory={sim.toggleCategory}
          onSpeedChange={sim.setSpeed}
          onOpenSettings={() => setSettingsOpen(true)}
          onLogout={onLogout}
        />

        <section aria-label="Métricas" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <MetricCard
            index={0}
            label="Active time"
            value={formatClock(state.activeSeconds)}
            hint={state.status === 'running' ? '● Operational' : state.status === 'paused' ? '● Paused' : '● Idle'}
            icon={Clock}
            accent="cyan"
            led={led}
          />
          <MetricCard
            index={1}
            label="Total HITS"
            value={formatCount(state.totalEvents)}
            hint="HIT stream"
            icon={Activity}
            accent="purple"
          />
          <MetricCard
            index={2}
            label="Valid HITS"
            value={formatCount(state.validEvents)}
            hint={`${validRatio}% validated`}
            icon={CheckCircle2}
            accent="green"
          />
          <MetricCard
            index={3}
            label="Process rate"
            value={state.processRate.toFixed(2)}
            hint="HITS / s"
            icon={Gauge}
            accent="amber"
            led={led}
          />
        </section>

        <section
          aria-label="Señal de actividad"
          className="glass-panel animate-enter overflow-hidden [--panel-accent:var(--bullion-cyan)]"
        >
          <Waveform status={state.status} speed={state.speed} />
        </section>

        <div className="grid gap-4 sm:gap-5 lg:grid-cols-[1.4fr_1fr]">
          <ActivityMonitor
            activeCategories={state.activeCategories}
            monitorIds={state.monitorIds}
            counts={state.categoryCounts}
            status={state.status}
            onShowDetails={showLatestDetails}
          />
          <SimulationData status={state.status} speed={state.speed} hitCount={state.validEvents} />
        </div>

        {access ? (
          <section
            aria-label="Tu licencia"
            className="glass-panel flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 text-[11px] uppercase tracking-widest text-dim"
          >
            <span>Redes: <span className="text-ink">{permissions.categories.length > 0 ? permissions.categories.join(' · ') : 'Ninguna'}</span></span>
            <span>Potencias: <span className="text-ink">{permissions.speeds.map((p) => `x${p}`).join(' · ')}</span></span>
            {expiry ? <span>Vence: <span className="text-ink">{expiry}</span></span> : null}
            <span className="normal-case tracking-normal">
              Actividad simulada de demostración. No representa minería real, saldos ni ganancias.
            </span>
          </section>
        ) : null}

        {showTerminal ? <TerminalPanel lines={state.terminal} isRunning={sim.isRunning} /> : null}

        {showHistory ? (
          <EventHistory
            events={state.events}
            totalEvents={state.totalEvents}
            onView={setDetailId}
            onToggleReviewed={sim.toggleReviewed}
            onExportJson={() => allowExport && exportJson()}
            onExportCsv={() => allowExport && exportCsv()}
          />
        ) : null}

        <footer className="px-2 pb-2 text-center text-[10px] uppercase leading-relaxed tracking-widest text-dim">
          Bullion Digital Activity Lab · HITS history {MAX_EVENTS_PERSISTED}
        </footer>
      </main>

      <SimulationControls
        status={state.status}
        canReset={hasActivity}
        onStart={sim.start}
        onPause={sim.pause}
        onResume={sim.resume}
        onReset={() => setConfirmReset(true)}
      />

      <EventDetailModal event={detailEvent} onClose={() => setDetailId(null)} />

      <UpgradeRequestModal
        item={lockedItem}
        owned={{ networks: permissions.categories, powers: permissions.speeds.filter((s) => s !== 1) }}
        onClose={() => setLockedItem(null)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        soundEnabled={state.soundEnabled}
        onSoundChange={sim.setSoundEnabled}
        onClearData={() => {
          setSettingsOpen(false)
          onClearData()
        }}
      />

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reiniciar sesión"
        description="Se borrarán contadores, historial y registro de actividad de la sesión actual. Tu configuración se mantiene."
        accent="red"
        footer={
          <>
            <NeonButton tone="ghost" onClick={() => setConfirmReset(false)}>
              Cancelar
            </NeonButton>
            <NeonButton
              tone="red"
              onClick={() => {
                sim.reset()
                setConfirmReset(false)
              }}
            >
              Reiniciar
            </NeonButton>
          </>
        }
      />
    </>
  )
}
