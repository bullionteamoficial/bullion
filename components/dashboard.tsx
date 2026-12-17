'use client'

import { OfficialText } from '@/components/official-badge'
import { Activity, ArrowUpRight, CheckCircle2, Clock, Gauge } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'

import { useLanguage } from '@/components/language-provider'

import { ActivityMonitor } from '@/components/activity-monitor'
import { AccumulatedHitValue } from '@/components/accumulated-hit-value'
import { CompactStats } from '@/components/compact-stats'
import { DashboardHeader } from '@/components/dashboard-header'
import { LatestHit } from '@/components/latest-hit'
import { MobileDisclosure } from '@/components/mobile-disclosure'
import { NetworkPowerStrip } from '@/components/network-power-strip'
import { RecentHits } from '@/components/recent-hits'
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
import { MiningCore } from '@/components/mining-core'
import { REQUEST_NOTICES, REQUEST_NOTICES_EN, UpgradeRequestModal } from '@/components/upgrade-request-modal'
import { useSimulation } from '@/hooks/use-simulation'
import { ALL_PERMISSIONS, permissionsFromAccess, type LockedItem } from '@/lib/dashboard-permissions'
import { buildCsvExport, buildJsonExport, downloadTextFile } from '@/lib/export'
import { MAX_EVENTS_PERSISTED } from '@/lib/simulation'
import { cn, formatClock, formatCount, formatUsd } from '@/lib/utils'

export interface DashboardAccess {
  networks: string[]
  powers: number[]
  hit_target_usd: number
  withdrawals_enabled: boolean
  withdrawals_note: string | null
  license_expires_at?: string | null
  request_status?: 'pending' | 'approved' | 'rejected' | null
  show_history: boolean
  allow_export: boolean
  show_terminal: boolean
}

interface DashboardProps {
  userId: string
  username: string
  isAdmin?: boolean
  access?: DashboardAccess
  requestNotice?: string
  cryptoCheckoutEnabled?: boolean
  /** Id del usuario cuando tiene activo el Modo Grabación DEMO; null en modo normal. */
  recordingUserId?: string | null
  onLogout: () => void
  onClearData: () => void
}

function formatExpiry(value: string | null | undefined) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function Dashboard({
  userId,
  username,
  isAdmin = false,
  access,
  requestNotice,
  cryptoCheckoutEnabled = false,
  recordingUserId = null,
  onLogout,
  onClearData,
}: DashboardProps) {
  const showTerminal = access?.show_terminal ?? true
  const showHistory = access?.show_history ?? true
  const allowExport = access?.allow_export ?? true
  const withdrawalsEnabled = access?.withdrawals_enabled ?? true
  const permissions = useMemo(
    () => (access ? permissionsFromAccess(access) : ALL_PERMISSIONS),
    [access],
  )
  const ownedUpgradeEntitlements = useMemo(
    () => ({ networks: permissions.categories, powers: permissions.speeds.filter((speed) => speed !== 1) }),
    [permissions],
  )
  const sim = useSimulation(permissions, userId, recordingUserId)
  const { state } = sim
  const withdrawalTarget = access?.hit_target_usd ?? 0
  const withdrawalTargetReached = state.totalSimulatedValue >= withdrawalTarget
  const withdrawalsAvailable = withdrawalsEnabled && withdrawalTargetReached
  const withdrawalMissing = Math.max(0, withdrawalTarget - state.totalSimulatedValue)
  const withdrawalProgress = withdrawalTarget <= 0
    ? 100
    : Math.min(100, Math.round((state.totalSimulatedValue / withdrawalTarget) * 100))
  const [detailId, setDetailId] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [withdrawId, setWithdrawId] = useState<string | null>(null)
  const [withdrawNetwork, setWithdrawNetwork] = useState('')
  const [withdrawAddress, setWithdrawAddress] = useState('')
  const [withdrawError, setWithdrawError] = useState('')
  const [withdrawSuccess, setWithdrawSuccess] = useState(false)
  const [refCopied, setRefCopied] = useState(false)
  const { lang, ready: languageReady } = useLanguage()
  const copy = lang === 'es'
    ? {
        details: 'Detalles', configure: 'Configurar redes y potencia', network: 'red', networks: 'redes',
        power: 'Potencia', metrics: 'Métricas', activeTime: 'Tiempo activo', operational: 'Operativo', paused: 'Pausado', idle: 'En espera',
        totalHits: 'HITS totales', validHits: 'HITS válidos', validated: 'validados', processRate: 'Ritmo de proceso',
        hitMonitor: 'Monitor de HITS', nodeStatus: 'Estado del nodo', license: 'Licencia', expires: 'Vence', none: 'Ninguna',
        withdrawalsUnavailable: 'Retiros no disponibles por ahora.', terminal: 'Terminal de proceso', lines: 'líneas',
        history: 'Historial de HITS', events: 'eventos', resetTitle: 'Reiniciar sesión',
        resetDescription: 'Se borrarán contadores, historial y registro de actividad de la sesión actual. Tu configuración se mantiene.',
        cancel: 'Cancelar', reset: 'Reiniciar', footer: 'historial de HITS',
      }
    : {
        details: 'Details', configure: 'Configure networks and power', network: 'network', networks: 'networks',
        power: 'Power', metrics: 'Metrics', activeTime: 'Active time', operational: 'Operational', paused: 'Paused', idle: 'Idle',
        totalHits: 'Total HITS', validHits: 'Valid HITS', validated: 'validated', processRate: 'Process rate',
        hitMonitor: 'HIT Monitor', nodeStatus: 'Node Status', license: 'License', expires: 'Expires', none: 'None',
        withdrawalsUnavailable: 'Withdrawals are currently unavailable.', terminal: 'Process Terminal', lines: 'lines',
        history: 'HIT History', events: 'events', resetTitle: 'Reset session',
        resetDescription: 'Counters, history, and the current session activity log will be cleared. Your settings will be preserved.',
        cancel: 'Cancel', reset: 'Reset', footer: 'HITS history',
      }
  const [lockedItem, setLockedItem] = useState<LockedItem | null>(null)
  const notice = requestNotice ? (lang === 'es' ? REQUEST_NOTICES : REQUEST_NOTICES_EN)[requestNotice] : undefined
  const expiry = formatExpiry(access?.license_expires_at)
  const withdrawalCopy = lang === 'es'
    ? {
        title: 'Retirar fondos', cancel: 'Cancelar', continue: 'Continuar', network: 'Red de retiro',
        wallet: 'Dirección de wallet', placeholder: 'Introducí tu dirección de wallet',
        warning: 'Verificá que la dirección corresponda a la red seleccionada. Los envíos a redes incorrectas pueden provocar pérdidas de fondos.',
        required: 'Seleccioná una red e introducí una dirección de wallet.', invalid: 'La dirección no coincide con el formato esperado para la red seleccionada.',
        success: 'Solicitud de retiro registrada correctamente.', progress: 'Progreso para retirar',
        accumulated: 'Acumulado', target: 'Objetivo', remaining: 'Faltante',
        ready: 'Objetivo alcanzado. Ya podés continuar con el retiro.',
        minimum: 'Retiro mínimo bajo',
        pending: `Todavía faltan ${formatUsd(withdrawalMissing)} para habilitar el retiro.`,
      }
    : {
        title: 'Withdraw funds', cancel: 'Cancel', continue: 'Continue', network: 'Withdrawal network',
        wallet: 'Wallet address', placeholder: 'Enter your wallet address',
        warning: 'Verify that the address matches the selected network. Sending to the wrong network may result in loss of funds.',
        required: 'Select a network and enter a wallet address.', invalid: 'The address does not match the expected format for the selected network.',
        success: 'Withdrawal request registered successfully.', progress: 'Withdrawal progress',
        accumulated: 'Accumulated', target: 'Target', remaining: 'Remaining',
        ready: 'Target reached. You can continue with the withdrawal.',
        minimum: 'Low minimum withdrawal',
        pending: `${formatUsd(withdrawalMissing)} is still required to enable the withdrawal.`,
      }
  const withdrawalBlockedReason = !withdrawalsEnabled
    ? access?.withdrawals_note ?? copy.withdrawalsUnavailable
    : withdrawalCopy.pending

  function isValidWithdrawalAddress(network: string, address: string) {
    const value = address.trim()
    if (network === 'btc') return /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,87}$/.test(value)
    if (network === 'eth' || network === 'bnb') return /^0x[a-fA-F0-9]{40}$/.test(value)
    if (network === 'tron') return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(value)
    if (network === 'sol') return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value)
    return false
  }

  function submitWithdrawal() {
    if (!withdrawalsAvailable) {
      setWithdrawError(withdrawalBlockedReason)
      return
    }
    if (!withdrawNetwork || !withdrawAddress.trim()) {
      setWithdrawError(withdrawalCopy.required)
      return
    }
    if (!isValidWithdrawalAddress(withdrawNetwork, withdrawAddress)) {
      setWithdrawError(withdrawalCopy.invalid)
      return
    }
    setWithdrawError('')
    setWithdrawSuccess(true)
    window.setTimeout(() => {
      setWithdrawId(null)
      setWithdrawNetwork('')
      setWithdrawAddress('')
      setWithdrawSuccess(false)
    }, 1200)
  }

  const detailEvent = useMemo(
    () => (detailId ? (state.events.find((e) => e.id === detailId) ?? null) : null),
    [detailId, state.events],
  )

  const requestWithdrawal = useCallback((id: string) => {
    setWithdrawId(id)
    setWithdrawNetwork('')
    setWithdrawAddress('')
    setWithdrawError('')
    setWithdrawSuccess(false)
  }, [])

  const latestHit = useMemo(
    () => state.events.find((e) => e.status === 'VERIFIED') ?? state.events[0] ?? null,
    [state.events],
  )
  const recentHits = useMemo(
    () => state.events.filter((e) => e.id !== latestHit?.id).slice(0, 3),
    [state.events, latestHit],
  )

  const [historyOpen, setHistoryOpen] = useState(false)
  const historyRef = useRef<HTMLDivElement>(null)
  const openFullHistory = useCallback(() => {
    setHistoryOpen(true)
    window.requestAnimationFrame(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      historyRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    })
  }, [])

  const withdrawBusyId = withdrawSuccess ? withdrawId : null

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
  const metricsGrid = (
    <section aria-label={copy.metrics} className="grid grid-cols-2 gap-2 sm:gap-4">
      <MetricCard
        index={0}
        label={copy.activeTime}
        value={formatClock(state.activeSeconds)}
        hint={'● ' + (state.status === 'running' ? copy.operational : state.status === 'paused' ? copy.paused : copy.idle)}
        icon={Clock}
        accent="cyan"
        led={led}
      />
      <MetricCard
        index={1}
        label={copy.totalHits}
        value={formatCount(state.totalEvents)}
        hint="HIT stream"
        icon={Activity}
        accent="purple"
      />
      <MetricCard
        index={2}
        label={copy.validHits}
        value={formatCount(state.validEvents)}
        hint={validRatio + '% ' + copy.validated}
        icon={CheckCircle2}
        accent="green"
      />
      <MetricCard
        index={3}
        label={copy.processRate}
        value={state.processRate.toFixed(2)}
        hint="HITS / s"
        icon={Gauge}
        accent="amber"
        led={led}
      />
    </section>
  )

  return (
    <div className={cn('dashboard-theme', !languageReady && 'invisible')}>
      <ToastNotification toast={state.toast} />

      <main className="dashboard-shell mx-auto flex w-full max-w-[1500px] flex-col gap-3 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))] min-[375px]:px-4 sm:gap-4 sm:px-6 sm:pt-5 sm:pb-32">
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
            <OfficialText>{notice.text}</OfficialText>
          </p>
        ) : null}

        <section className="dashboard-card glass-panel flex flex-col gap-3 border border-neon-green/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-neon-green">{lang === 'es' ? 'Invita y cobra comisión' : 'Invite and earn commission'}</p>
            <p className="mt-1 break-all text-[11px] text-dim">/?ref={encodeURIComponent(userId)}</p>
          </div>
          <button type="button" onClick={async () => { const link = `${window.location.origin}/?ref=${encodeURIComponent(userId)}`; await navigator.clipboard?.writeText(link); setRefCopied(true); window.setTimeout(() => setRefCopied(false), 1800) }} className="min-h-10 shrink-0 rounded-full border border-neon-green/30 px-4 text-xs font-semibold text-neon-green">
            {refCopied ? (lang === 'es' ? 'Copiado' : 'Copied') : (lang === 'es' ? 'Copiar enlace' : 'Copy link')}
          </button>
        </section>

        <DashboardHeader
          status={state.status}
          permissions={permissions}
          onRequestLocked={setLockedItem}
          username={username}
          isAdmin={isAdmin}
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

        <div className="dashboard-primary-grid min-w-0">
          <div className="dashboard-core">
            <MiningCore
              status={state.status}
              speed={state.speed}
              totalEvents={state.totalEvents}
              validEvents={state.validEvents}
              validRatio={validRatio}
              activeCategories={state.activeCategories}
              counts={state.categoryCounts}
              accumulatedValue={state.totalSimulatedValue}
              latestEventId={latestHit?.id}
            />
          </div>

          <div className="dashboard-value min-w-0">
            <AccumulatedHitValue
              value={state.totalSimulatedValue}
              validHits={state.validEvents}
              latestEventId={latestHit?.id}
            />
          </div>

          <div className="dashboard-network-strip min-w-0">
            <NetworkPowerStrip
              allowedCategories={permissions.categories}
              activeCategories={state.activeCategories}
              allowedSpeeds={permissions.speeds}
              speed={state.speed}
              onToggleCategory={sim.toggleCategory}
              onSpeedChange={sim.setSpeed}
              onRequestLocked={setLockedItem}
            />
          </div>

          <div className="dashboard-latest min-w-0">
            <LatestHit
              event={latestHit}
              withdrawBusyId={withdrawBusyId}
              onView={setDetailId}
              onWithdraw={requestWithdrawal}
            />
          </div>

          <div className="dashboard-desktop-metrics hidden min-w-0 lg:block">
            {metricsGrid}
          </div>

          <div className="dashboard-compact-stats min-w-0">
            <CompactStats validEvents={state.validEvents} activeSeconds={state.activeSeconds} />
          </div>
        </div>

        {showHistory ? (
          <RecentHits
            events={recentHits}
            withdrawBusyId={withdrawBusyId}
            onView={setDetailId}
            onWithdraw={requestWithdrawal}
            onOpenFull={openFullHistory}
          />
        ) : null}

        <div className="flex flex-col border-b border-white/[0.07] sm:contents">
          <h2 className="pb-2 text-[11px] uppercase tracking-[0.22em] text-dim sm:hidden">{copy.details}</h2>

          <div className="lg:hidden">
            <MobileDisclosure title={copy.metrics} summary={state.processRate.toFixed(2) + ' HITS/s'}>
              {metricsGrid}
            </MobileDisclosure>
          </div>

          <div className="grid gap-0 sm:gap-5 lg:grid-cols-[1.4fr_1fr]">
            <MobileDisclosure title={copy.hitMonitor}>
              <ActivityMonitor
                activeCategories={state.activeCategories}
                monitorIds={state.monitorIds}
                counts={state.categoryCounts}
                status={state.status}
                onShowDetails={showLatestDetails}
              />
            </MobileDisclosure>
            <MobileDisclosure title={copy.nodeStatus}>
              <SimulationData status={state.status} speed={state.speed} hitCount={state.validEvents} />
            </MobileDisclosure>
          </div>

          {access ? (
            <MobileDisclosure title={copy.license} summary={expiry ? copy.expires + ' ' + expiry : undefined}>
              <section
                aria-label="Tu licencia"
                className="dashboard-card glass-panel grid grid-cols-2 items-center gap-x-4 gap-y-1.5 px-3 py-2.5 text-[10px] uppercase tracking-widest text-dim sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-2 sm:px-4 sm:py-3 sm:text-[11px]"
              >
                <span className="col-span-2 sm:col-auto">{copy.networks}: <span className="text-ink">{permissions.categories.length > 0 ? permissions.categories.join(' · ') : copy.none}</span></span>
                <span className="col-span-2 sm:col-auto">{lang === 'es' ? 'Potencias' : 'Powers'}: <span className="text-ink">{permissions.speeds.map((power) => 'x' + power).join(' · ')}</span></span>
                {expiry ? <span>{copy.expires}: <span className="text-ink">{expiry}</span></span> : null}
              </section>
            </MobileDisclosure>
          ) : null}

          {showTerminal ? (
            <MobileDisclosure title={copy.terminal} summary={state.terminal.length + ' ' + copy.lines}>
              <TerminalPanel lines={state.terminal} isRunning={sim.isRunning} />
            </MobileDisclosure>
          ) : null}

          {showHistory ? (
            <div ref={historyRef} className="scroll-mt-4 sm:contents">
              <MobileDisclosure
                title={copy.history}
                summary={state.events.length + ' ' + copy.events}
                open={historyOpen}
                onOpenChange={setHistoryOpen}
              >
                <EventHistory
                  events={state.events}
                  totalEvents={state.totalEvents}
                  totalSimulatedValue={state.totalSimulatedValue}
                  onView={setDetailId}
                  onToggleReviewed={sim.toggleReviewed}
                  onWithdraw={requestWithdrawal}
                  onExportJson={() => allowExport && exportJson()}
                  onExportCsv={() => allowExport && exportCsv()}
                />
              </MobileDisclosure>
            </div>
          ) : null}
        </div>

        <footer className="px-2 pb-2 text-center text-[10px] uppercase leading-relaxed tracking-widest text-dim">
          Bullion Digital Activity Lab · {copy.footer} {MAX_EVENTS_PERSISTED}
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

      <Modal
        open={withdrawId !== null}
        onClose={() => setWithdrawId(null)}
        title={withdrawalCopy.title}
        accent="green"
        footer={
          <>
            <NeonButton tone="ghost" onClick={() => setWithdrawId(null)}>{withdrawalCopy.cancel}</NeonButton>
            <NeonButton tone="green" onClick={submitWithdrawal} disabled={!withdrawalsAvailable || withdrawSuccess}>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
              {withdrawalCopy.continue}
            </NeonButton>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <section aria-labelledby="withdraw-progress-title" className="rounded-xl border border-white/10 bg-black/25 p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 id="withdraw-progress-title" className="text-[10px] font-semibold uppercase tracking-widest text-dim">
                {withdrawalCopy.progress}
              </h3>
              <span className="font-mono text-xs font-semibold tabular-nums text-neon-green">{withdrawalProgress}%</span>
            </div>
            <div
              role="progressbar"
              aria-label={withdrawalCopy.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={withdrawalProgress}
              aria-valuetext={`${formatUsd(state.totalSimulatedValue)} / ${formatUsd(withdrawalTarget)}`}
              className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-neon-green/65 to-neon-green transition-[width] duration-500 motion-reduce:transition-none"
                style={{ width: `${withdrawalProgress}%` }}
              />
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div>
                <dt className="text-[9px] uppercase tracking-widest text-dim">{withdrawalCopy.accumulated}</dt>
                <dd className="mt-1 text-xs font-semibold tabular-nums text-ink">{formatUsd(state.totalSimulatedValue)}</dd>
              </div>
              <div>
                <dt className="text-[9px] uppercase tracking-widest text-dim">{withdrawalCopy.target}</dt>
                <dd className="mt-1 text-xs font-semibold tabular-nums text-ink">{formatUsd(withdrawalTarget)}</dd>
              </div>
              <div>
                <dt className="text-[9px] uppercase tracking-widest text-dim">{withdrawalCopy.remaining}</dt>
                <dd className="mt-1 text-xs font-semibold tabular-nums text-ink">{formatUsd(withdrawalMissing)}</dd>
              </div>
            </dl>
          </section>

          {!withdrawalsAvailable ? (
            <p role="status" className="rounded-md border border-amber-300/35 bg-amber-300/5 px-3 py-3 text-xs leading-relaxed text-amber-200">
              {withdrawalBlockedReason}
            </p>
          ) : withdrawSuccess ? (
            <p role="status" className="rounded-md border border-neon-green/40 bg-neon-green/10 px-3 py-3 text-sm text-neon-green">
              {withdrawalCopy.success}
            </p>
          ) : (
            <div>
              <p className="mb-4 text-xs leading-relaxed text-neon-green">{withdrawalCopy.ready} · {withdrawalCopy.minimum}: {formatUsd(withdrawalTarget)}</p>
              <label className="block text-[10px] font-semibold uppercase tracking-widest text-dim" htmlFor="withdraw-network">
                {withdrawalCopy.network}
              </label>
              <select
                id="withdraw-network"
                value={withdrawNetwork}
                onChange={(event) => { setWithdrawNetwork(event.target.value); setWithdrawError('') }}
                className="mt-2 w-full rounded-md border border-white/15 bg-black/40 px-3 py-3 text-xs text-ink outline-none transition focus:border-neon-green focus:ring-1 focus:ring-neon-green/40"
              >
                <option value="">—</option>
                <option value="btc">Bitcoin (BTC)</option>
                <option value="eth">Ethereum (ERC-20)</option>
                <option value="bnb">BNB Smart Chain</option>
                <option value="tron">TRON (TRC-20)</option>
                <option value="sol">Solana (SOL)</option>
              </select>
              <label className="mt-4 block text-[10px] font-semibold uppercase tracking-widest text-dim" htmlFor="withdraw-address">
                {withdrawalCopy.wallet}
              </label>
              <input
                id="withdraw-address"
                value={withdrawAddress}
                onChange={(event) => { setWithdrawAddress(event.target.value); setWithdrawError('') }}
                placeholder={withdrawalCopy.placeholder}
                autoComplete="off"
                className="mt-2 w-full rounded-md border border-white/15 bg-black/40 px-3 py-3 text-xs text-ink outline-none transition focus:border-neon-green focus:ring-1 focus:ring-neon-green/40"
              />
              <p className="mt-2 text-[10px] leading-relaxed text-dim">{withdrawalCopy.warning}</p>
              {withdrawError ? <p role="alert" className="mt-3 text-xs text-red-300">{withdrawError}</p> : null}
            </div>
          )}
        </div>
      </Modal>

      <UpgradeRequestModal
        item={lockedItem}
        owned={ownedUpgradeEntitlements}
        checkoutAvailable={cryptoCheckoutEnabled}
        onClose={() => setLockedItem(null)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        soundEnabled={state.soundEnabled}
        onSoundChange={sim.setSoundEnabled}
        recordingEnabled={recordingUserId !== null}
        recordingValue={state.recordingBaseValue}
        onRecordingValueChange={sim.setRecordingValue}
        recordingSeconds={state.recordingBaseSeconds}
        onRecordingTimeChange={sim.setRecordingTime}
        recordingHits={state.recordingBaseHits}
        onRecordingHitsChange={sim.setRecordingHits}
        onClearData={() => {
          setSettingsOpen(false)
          onClearData()
        }}
      />

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title={copy.resetTitle}
        description={copy.resetDescription}
        accent="red"
        footer={
          <>
            <NeonButton tone="ghost" onClick={() => setConfirmReset(false)}>
              {copy.cancel}
            </NeonButton>
            <NeonButton
              tone="red"
              onClick={() => {
                sim.reset()
                setConfirmReset(false)
              }}
            >
              {copy.reset}
            </NeonButton>
          </>
        }
      />
    </div>
  )
}
