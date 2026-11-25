'use client'

import { AccumulatedHitValue, type DailyHitBudget } from '@/components/accumulated-hit-value'
import { useLanguage } from '@/components/language-provider'
import { Waveform } from '@/components/waveform'
import { CATEGORIES } from '@/lib/simulation'
import type { CategoryId, SimulationStatus, SpeedMultiplier } from '@/lib/types'
import { cn, formatCount } from '@/lib/utils'

interface MiningCoreProps {
  status: SimulationStatus
  speed: SpeedMultiplier
  totalEvents: number
  validEvents: number
  validRatio: number
  activeCategories: CategoryId[]
  counts: Record<CategoryId, number>
  accumulatedValue: number
  latestEventId?: string
  dailyBudget?: DailyHitBudget | null
}

export const STATUS_COPY: Record<SimulationStatus, string> = {
  running: 'ONLINE',
  paused: 'PAUSED',
  idle: 'STANDBY',
}

export const STATUS_COLOR: Record<SimulationStatus, string> = {
  running: 'var(--bullion-green)',
  paused: 'var(--bullion-amber)',
  idle: '#5b5f6b',
}

const SEGMENT_GAP = 1.6

export function MiningCore({
  status,
  speed,
  totalEvents,
  validEvents,
  validRatio,
  activeCategories,
  counts,
  accumulatedValue,
  latestEventId,
  dailyBudget,
}: MiningCoreProps) {
  const { lang } = useLanguage()
  const running = status === 'running'
  const statusCopy = lang === 'es'
    ? { running: 'EN LÍNEA', paused: 'PAUSADO', idle: 'EN ESPERA' }
    : STATUS_COPY
  const total = activeCategories.reduce((sum, id) => sum + (counts[id] ?? 0), 0)

  let cursor = 0
  const segments = activeCategories.map((id) => {
    const share = total > 0 ? ((counts[id] ?? 0) / total) * 100 : 100 / activeCategories.length
    const length = Math.max(0, share - (activeCategories.length > 1 ? SEGMENT_GAP : 0))
    const segment = { id, length, offset: -cursor }
    cursor += share
    return segment
  })

  const orbitDuration = `${(7 / (1 + speed * 0.3)).toFixed(2)}s`
  const distribution = activeCategories.map((id) => `${id} ${counts[id] ?? 0}`).join(', ')
  const powerLabel = speed === 1 ? '1x' : `x${speed}`
  const totalLabel = formatCount(totalEvents)

  return (
    <>
      <section aria-label="BULLION MINING" className="animate-enter sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xs font-bold tracking-[0.26em] text-neon-cyan">BULLION MINING</h2>
          <p className="flex items-center gap-2 rounded-full border border-neon-cyan/30 px-2.5 py-1">
            <span className="text-[10px] tracking-[0.16em] text-dim">{lang === 'es' ? 'POTENCIA' : 'POWER'}</span>
            <span className="font-display text-sm font-black leading-none tabular-nums text-neon-cyan">
              {powerLabel}
            </span>
          </p>
        </div>

        <div className="mt-2">
          <AccumulatedHitValue
            value={accumulatedValue}
            validHits={validEvents}
            latestEventId={latestEventId}
            variant="compact"
            dailyBudget={dailyBudget}
          />
        </div>

        <div className="relative mx-auto mt-3 aspect-square w-[min(46vw,9.75rem)]">
          {running ? (
            <span
              className="core-aura absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(227,189,98,0.14),transparent_68%)]"
              aria-hidden="true"
            />
          ) : null}
          <svg
            viewBox="0 0 120 120"
            className="absolute inset-0 size-full"
            role="img"
            aria-label={`Distribución de HITS por red. ${distribution}`}
          >
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="4" />
            <g transform="rotate(-90 60 60)">
              {segments.map(({ id, length, offset }) => (
                <circle
                  key={id}
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  pathLength={100}
                  stroke={CATEGORIES[id].colorVar}
                  strokeWidth="4"
                  strokeOpacity={total > 0 ? 0.9 : 0.3}
                  style={{
                    strokeDasharray: `${length} ${100 - length}`,
                    strokeDashoffset: offset,
                    transition: 'stroke-dasharray 0.7s ease, stroke-dashoffset 0.7s ease, stroke-opacity 0.4s ease',
                  }}
                />
              ))}
            </g>
          </svg>
          {running ? (
            <svg
              viewBox="0 0 120 120"
              className="core-orbit absolute inset-0 size-full"
              style={{ ['--orbit-duration' as string]: orbitDuration }}
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="58"
                fill="none"
                pathLength={100}
                stroke="#f3d78a"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeDasharray="10 90"
              />
            </svg>
          ) : null}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
            <span className="text-[10px] uppercase tracking-[0.22em] text-dim">Total HITS</span>
            <span
              key={totalEvents}
              className="animate-value-flash gold-metal gold-metal--quiet mt-1.5 font-display text-[1.7rem] font-black leading-none tabular-nums"
            >
              {totalLabel}
            </span>
            <span className="mt-2 flex items-center gap-2 text-[10px] font-bold tracking-[0.2em]" style={{ color: STATUS_COLOR[status] }}>
              <span
                className="led"
                data-pulse={running}
                style={{ ['--led-color' as string]: STATUS_COLOR[status] }}
                aria-hidden="true"
              />
              {statusCopy[status]}
            </span>
          </div>
        </div>

        <div className="mt-1.5 [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent)]">
          <Waveform status={status} speed={speed} quiet className="h-5 w-full" />
        </div>
      </section>

      <section
        aria-label="BULLION MINING"
        className="dashboard-card glass-panel animate-enter hidden overflow-hidden sm:block [--panel-accent:var(--bullion-cyan)]"
      >
        <div className="grid grid-cols-[auto_1fr] items-center gap-3 p-3 sm:gap-5 sm:p-4 lg:grid-cols-[10.5rem_minmax(0,1fr)] lg:grid-rows-[auto_10.5rem_7.5rem] lg:items-stretch lg:gap-x-5 lg:gap-y-4 lg:px-5 lg:py-4">
          <div className="mining-accumulated-summary hidden lg:col-span-2 lg:block">
            <AccumulatedHitValue
              value={accumulatedValue}
              validHits={validEvents}
              latestEventId={latestEventId}
              variant="integrated"
              dailyBudget={dailyBudget}
            />
          </div>

          <div className="mining-core-ring relative size-[7.25rem] shrink-0 sm:size-36 lg:size-[10.5rem]">
            {running ? (
              <span
                className="core-aura absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(227,189,98,0.28),transparent_68%)]"
                aria-hidden="true"
              />
            ) : null}
            <svg viewBox="0 0 120 120" className="absolute inset-0 size-full" role="img" aria-label={`Distribución de HITS por red. ${distribution}`}>
              <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
              <g transform="rotate(-90 60 60)">
                {segments.map(({ id, length, offset }) => (
                  <circle
                    key={id}
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    pathLength={100}
                    stroke={CATEGORIES[id].colorVar}
                    strokeWidth="10"
                    strokeOpacity={total > 0 ? 1 : 0.3}
                    style={{
                      strokeDasharray: `${length} ${100 - length}`,
                      strokeDashoffset: offset,
                      transition: 'stroke-dasharray 0.7s ease, stroke-dashoffset 0.7s ease, stroke-opacity 0.4s ease',
                    }}
                  />
                ))}
              </g>
              <circle cx="60" cy="60" r="35" fill="none" stroke="rgba(227,189,98,0.28)" strokeWidth="1" strokeDasharray="1 3.2" />
            </svg>
            {running ? (
              <svg
                viewBox="0 0 120 120"
                className="core-orbit absolute inset-0 size-full"
                style={{ ['--orbit-duration' as string]: orbitDuration }}
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="57"
                  fill="none"
                  pathLength={100}
                  stroke="#f3d78a"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeDasharray="12 88"
                  style={{ filter: 'drop-shadow(0 0 3px #e3bd62)' }}
                />
              </svg>
            ) : null}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[8px] uppercase tracking-[0.22em] text-dim sm:text-[9px]">{lang === 'es' ? 'Potencia' : 'Power'}</span>
              <span className="gold-metal font-display text-xl font-black leading-tight sm:text-3xl">{powerLabel}</span>
              <span className="text-[8px] font-bold tracking-[0.18em] sm:text-[10px]" style={{ color: STATUS_COLOR[status] }}>
                {statusCopy[status]}
              </span>
            </div>
          </div>

          <div className="mining-core-total min-w-0 lg:flex lg:h-full lg:flex-col lg:justify-center lg:border-l lg:border-white/[0.07] lg:pl-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-[10px] font-bold uppercase tracking-[0.24em] text-neon-cyan sm:text-xs">
                BULLION MINING
              </h2>
              <span
                className="led"
                data-pulse={running}
                style={{ ['--led-color' as string]: STATUS_COLOR[status] }}
                aria-hidden="true"
              />
            </div>
            <p className="mt-1.5 text-[9px] uppercase tracking-[0.2em] text-dim sm:mt-3 sm:text-[10px]">Total HITS</p>
            <p
              key={totalEvents}
              className="animate-value-flash gold-metal truncate font-display text-3xl font-black leading-none tabular-nums sm:mt-1 sm:text-4xl lg:text-[2.65rem]"
            >
              {totalLabel}
            </p>

            <div className="mt-2.5 sm:mt-4">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-widest text-dim sm:text-[10px]">
                <span>
                  {lang === 'es' ? 'Válidos' : 'Valid'} <span className="font-semibold tabular-nums text-ink">{formatCount(validEvents)}</span>
                </span>
                <span className="font-semibold tabular-nums text-neon-green">{validRatio}%</span>
              </div>
              <div
                className="relative mt-1 h-1 overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-label="HITS validados"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={validRatio}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-neon-green/70 to-neon-green transition-[width] duration-700"
                  style={{ width: `${validRatio}%`, boxShadow: '0 0 10px var(--bullion-green)' }}
                />
                {running ? (
                  <span className="core-shimmer absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/40 to-transparent" aria-hidden="true" />
                ) : null}
              </div>
            </div>

            {activeCategories.length > 0 ? (
              <ul className="mt-2.5 flex flex-wrap gap-1 sm:mt-4 sm:gap-1.5" aria-label="HITS por red">
                {activeCategories.map((id) => (
                  <li
                    key={id}
                    className="flex items-center gap-1 rounded-full border border-white/10 bg-black/30 px-1.5 py-0.5 text-[9px] font-bold tracking-wider tabular-nums text-ink sm:px-2 sm:text-[10px]"
                  >
                    <span
                      className="size-1.5 rounded-full"
                      style={{ background: CATEGORIES[id].colorVar, boxShadow: `0 0 6px ${CATEGORIES[id].colorVar}` }}
                      aria-hidden="true"
                    />
                    {id}
                    <span className={cn('font-normal', counts[id] > 0 ? 'text-ink' : 'text-dim')}>{counts[id] ?? 0}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="mining-core-wave col-span-2 -mx-3 -mb-3 border-t border-white/[0.07] bg-black/25 sm:-mx-5 sm:-mb-5 lg:m-0 lg:min-h-0 lg:overflow-hidden lg:rounded-xl lg:border lg:border-white/[0.07] lg:bg-black/30">
            <Waveform status={status} speed={speed} className="h-14 w-full lg:h-full lg:min-h-28" />
          </div>
        </div>
      </section>
    </>
  )
}
