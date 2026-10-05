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
import { useSimulation } from '@/hooks/use-simulation'
import { buildCsvExport, buildJsonExport, downloadTextFile } from '@/lib/export'
import { MAX_EVENTS_PERSISTED } from '@/lib/simulation'
import { formatClock, formatCount } from '@/lib/utils'

interface DashboardProps {
  username: string
  onLogout: () => void
  onClearData: () => void
}

export function Dashboard({ username, onLogout, onClearData }: DashboardProps) {
  const sim = useSimulation()
  const { state } = sim
  const [detailId, setDetailId] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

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
        <DashboardHeader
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
            label="Total events"
            value={formatCount(state.totalEvents)}
            hint="Event stream"
            icon={Activity}
            accent="purple"
          />
          <MetricCard
            index={2}
            label="Valid events"
            value={formatCount(state.validEvents)}
            hint={`${validRatio}% validated`}
            icon={CheckCircle2}
            accent="green"
          />
          <MetricCard
            index={3}
            label="Process rate"
            value={state.processRate.toFixed(2)}
            hint="Events / s"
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
          <SimulationData />
        </div>

        <TerminalPanel lines={state.terminal} isRunning={sim.isRunning} />

        <EventHistory
          events={state.events}
          totalEvents={state.totalEvents}
          totalSimulatedValue={state.totalSimulatedValue}
          onView={setDetailId}
          onToggleReviewed={sim.toggleReviewed}
          onExportJson={exportJson}
          onExportCsv={exportCsv}
        />

        <footer className="px-2 pb-2 text-center text-[10px] uppercase leading-relaxed tracking-widest text-dim">
          Bullion Digital Activity Lab · History {MAX_EVENTS_PERSISTED}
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
