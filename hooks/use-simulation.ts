'use client'

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'

import { useBasicProfileLedger } from '@/hooks/use-basic-profile-ledger'
import { useSound } from '@/hooks/use-sound'
import {
  CATEGORY_IDS,
  MAX_EVENTS_IN_MEMORY,
  MAX_TERMINAL_LINES,
  SPEEDS,
  basicProfileDailyCapCents,
  buildDemoEvent,
  buildEvent,
  computeProcessRate,
  createEventSeed,
  formatAmount,
  isBasicPower,
  nextBasicProfileIntervalMs,
  nextDemoIntervalMs,
  type EventSeed,
} from '@/lib/simulation'
import { ALL_PERMISSIONS, samePermissions, type Permissions } from '@/lib/dashboard-permissions'
import {
  createDefaultDemoState,
  emptyCategoryCounts,
  loadDemoState,
  saveDemoState,
} from '@/lib/storage'
import type {
  CategoryId,
  DemoState,
  SimEvent,
  SimulationStatus,
  SoundCue,
  SpeedMultiplier,
  TerminalLine,
  TerminalTone,
  ToastData,
} from '@/lib/types'
import { maskId, shortId } from '@/lib/utils'

export interface SimState {
  status: SimulationStatus
  speed: SpeedMultiplier
  activeCategories: CategoryId[]
  activeSeconds: number
  totalEvents: number
  validEvents: number
  totalSimulatedValue: number
  recordingBaseValue: number
  recordingBaseSeconds: number
  recordingBaseHits: number
  events: SimEvent[]
  categoryCounts: Record<CategoryId, number>
  monitorIds: Record<CategoryId, string>
  terminal: TerminalLine[]
  processRate: number
  soundEnabled: boolean
  toast: ToastData | null
  cue: SoundCue | null
  seq: number
  permissions: Permissions
}

type Action =
  | { type: 'hydrate'; persisted: DemoState }
  | { type: 'applyPermissions'; permissions: Permissions }
  | { type: 'start'; now: number }
  | { type: 'pause'; now: number }
  | { type: 'reset' }
  | { type: 'tick'; seed: EventSeed; now: number; recording?: boolean }
  | { type: 'basicHitRecorded'; event: SimEvent; rateRoll: number }
  | { type: 'second' }
  | { type: 'toggleCategory'; id: CategoryId; now: number }
  | { type: 'setSpeed'; speed: SpeedMultiplier; now: number }
  | { type: 'toggleReviewed'; id: string }
  | { type: 'setSound'; enabled: boolean }
  | { type: 'setRecordingValue'; value: number }
  | { type: 'setRecordingTime'; seconds: number }
  | { type: 'setRecordingHits'; hits: number }

const INITIAL_MONITOR_IDS: Record<CategoryId, string> = {
  BTC: 'EVT-7F29A391C2',
  ETH: 'EVT-0A82D177B4',
  LTC: 'EVT-91D2F43A10',
  DOGE: 'EVT-5C10E8B2D9',
  SOL: 'EVT-C3B7120F46',
  XMR: 'EVT-2E94A6D81B',
}

const READY_LINES: Array<{ tone: TerminalTone; text: string }> = [
  { tone: 'green', text: '> SYSTEM INITIALIZED' },
  { tone: 'cyan', text: '> PROCESS CHANNEL READY' },
  { tone: 'slate', text: '> NODE STATUS UPDATED' },
]

function withLines(
  state: SimState,
  entries: Array<{ tone: TerminalTone; text: string }>,
  now: number | null,
): Pick<SimState, 'terminal' | 'seq'> {
  let seq = state.seq
  const added: TerminalLine[] = entries.map((entry) => {
    seq += 1
    return { id: seq, timestamp: now, tone: entry.tone, text: entry.text }
  })
  return {
    terminal: [...state.terminal, ...added].slice(-MAX_TERMINAL_LINES),
    seq,
  }
}

function clampToPermissions(state: SimState, permissions: Permissions): SimState {
  const allowed = state.activeCategories.filter((id) => permissions.categories.includes(id))
  const activeCategories = allowed.length > 0 ? allowed : permissions.categories.slice(0, 1)
  const speed = permissions.speeds.includes(state.speed) ? state.speed : 1
  const status =
    activeCategories.length === 0 && state.status === 'running' ? 'paused' : state.status
  const unchanged =
    speed === state.speed &&
    status === state.status &&
    activeCategories.join() === state.activeCategories.join() &&
    samePermissions(state.permissions, permissions)
  if (unchanged) return state
  return {
    ...state,
    permissions,
    activeCategories,
    speed,
    status,
    processRate: status === 'running' ? computeProcessRate(speed, 0.5) : 0,
  }
}

/**
 * Reparte el recuento inicial entre las redes manteniendo la proporción actual.
 * En una cuenta sin historial se asigna a la primera red activa.
 */
function rebaseCategoryCounts(
  counts: Record<CategoryId, number>,
  target: number,
  activeCategories: CategoryId[],
): Record<CategoryId, number> {
  const next = { ...emptyCategoryCounts() }
  if (target === 0) return next
  const total = CATEGORY_IDS.reduce((sum, id) => sum + counts[id], 0)
  if (total === 0) {
    next[activeCategories[0] ?? CATEGORY_IDS[0]] = target
    return next
  }
  let remaining = target
  for (const id of CATEGORY_IDS) {
    const share = Math.floor((counts[id] / total) * target)
    next[id] = share
    remaining -= share
  }
  if (remaining > 0) {
    const primary = CATEGORY_IDS.reduce(
      (best, id) => counts[id] > counts[best] ? id : best,
      CATEGORY_IDS[0],
    )
    next[primary] += remaining
  }
  return next
}

function createInitialState(persisted: DemoState, permissions: Permissions): SimState {
  return clampToPermissions(buildInitialState(persisted, permissions), permissions)
}

function buildInitialState(persisted: DemoState, permissions: Permissions): SimState {
  return {
    permissions,
    status: 'idle',
    speed: persisted.speed,
    activeCategories: persisted.activeCategories,
    activeSeconds: persisted.activeSeconds,
    totalEvents: persisted.totalEvents,
    validEvents: persisted.validEvents,
    totalSimulatedValue: persisted.totalSimulatedValue,
    recordingBaseValue: persisted.recordingBaseValue,
    recordingBaseSeconds: persisted.recordingBaseSeconds,
    recordingBaseHits: persisted.recordingBaseHits,
    events: persisted.eventHistory,
    categoryCounts: persisted.categoryCounts,
    monitorIds: INITIAL_MONITOR_IDS,
    terminal: READY_LINES.map((line, index) => ({
      id: index + 1,
      timestamp: null,
      tone: line.tone,
      text: line.text,
    })),
    processRate: 0,
    soundEnabled: persisted.soundEnabled,
    toast: null,
    cue: null,
    seq: READY_LINES.length,
  }
}

function lazyInit(init: { permissions: Permissions; recordingUserId: string | null }): SimState {
  return createInitialState(createDefaultDemoState(), init.permissions)
}

function reducer(state: SimState, action: Action): SimState {
  switch (action.type) {
    case 'hydrate':
      return createInitialState(action.persisted, state.permissions)

    case 'applyPermissions':
      return clampToPermissions(state, action.permissions)

    case 'start': {
      if (state.status === 'running' || state.activeCategories.length === 0) return state
      const resuming = state.status === 'paused'
      const next: SimState = {
        ...state,
        status: 'running',
        processRate: computeProcessRate(state.speed, 0.5),
      }
      return {
        ...next,
        ...withLines(
          next,
          [
            {
              tone: 'green',
              text: resuming ? '> PROCESS RESUMED' : '> PROCESS STARTED',
            },
          ],
          action.now,
        ),
      }
    }

    case 'pause': {
      if (state.status !== 'running') return state
      const next: SimState = { ...state, status: 'paused', processRate: 0 }
      return {
        ...next,
        ...withLines(next, [{ tone: 'amber', text: '> PROCESS PAUSED' }], action.now),
      }
    }

    case 'reset': {
      const fresh = createDefaultDemoState()
      return createInitialState(
        {
          ...fresh,
          activeCategories: state.activeCategories,
          speed: state.speed,
          soundEnabled: state.soundEnabled,
          totalSimulatedValue: state.recordingBaseValue,
          recordingBaseValue: state.recordingBaseValue,
          activeSeconds: state.recordingBaseSeconds,
          recordingBaseSeconds: state.recordingBaseSeconds,
          totalEvents: state.recordingBaseHits,
          validEvents: state.recordingBaseHits,
          recordingBaseHits: state.recordingBaseHits,
          categoryCounts: rebaseCategoryCounts(emptyCategoryCounts(), state.recordingBaseHits, state.activeCategories),
        },
        state.permissions,
      )
    }

    case 'second': {
      if (state.status !== 'running') return state
      return { ...state, activeSeconds: state.activeSeconds + 1 }
    }

    case 'basicHitRecorded': {
      const { event, rateRoll } = action
      return {
        ...state,
        ...withLines(state, [{ tone: 'green', text: `[${event.category}] HIT_ID: ${shortId(event.id)} | STATUS: VERIFIED` }], event.timestamp),
        monitorIds: { ...state.monitorIds, [event.category]: event.id },
        processRate: state.status === 'running' ? computeProcessRate(state.speed, rateRoll) : 0,
      }
    }

    case 'tick': {
      if (state.status !== 'running' || state.activeCategories.length === 0) return state
      if (!action.recording && isBasicPower(state.speed)) return state
      const { seed, now } = action
      const entries: Array<{ tone: TerminalTone; text: string }> = []
      let validAdd = 0
      let valueAdd = 0
      let toast: ToastData | null = state.toast
      let seq = state.seq
      const outcome: { cue: SoundCue['kind'] | null } = { cue: null }

      const advanced = state.events.map((event) => {
        if (event.status === 'QUEUED') {
          entries.push({
            tone: 'cyan',
            text: `> EVENT RECEIVED [${event.category}] ${shortId(event.id)}`,
          })
          return { ...event, status: 'PROCESSING' as const }
        }
        if (event.status === 'PROCESSING') {
          if (event.willFail) {
            entries.push({
              tone: 'red',
              text: `✗ VALIDATION FAILED [${event.category}] ${shortId(event.id)}`,
            })
            outcome.cue = 'error'
            return { ...event, status: 'REJECTED' as const }
          }
          validAdd += 1
          valueAdd += event.value
          entries.push({
            tone: 'green',
            text: `✓ HIT VALIDATED [${event.category}] ${shortId(event.id)} | ${formatAmount(event.amount, event.category)}`,
          })
          if (outcome.cue !== 'error') outcome.cue = 'event'
          if (event.important) {
            seq += 1
            toast = {
              id: seq,
              title: 'HIT VALIDATED',
              detail: formatAmount(event.amount, event.category),
              eventId: maskId(event.id),
            }
          }
          return { ...event, status: 'VERIFIED' as const }
        }
        return event
      })

      const created = action.recording
        ? buildDemoEvent(seed, state.activeCategories, now)
        : buildEvent(seed, state.activeCategories, now)
      validAdd += 1
      valueAdd += created.value
      entries.push({
        tone: 'green',
        text: `[${created.category}] HIT_ID: ${shortId(created.id)} | STATUS: VERIFIED`,
      })

      seq += 1
      const cue: SoundCue | null = outcome.cue ? { id: seq, kind: outcome.cue } : state.cue
      const base: SimState = { ...state, seq }

      return {
        ...base,
        ...withLines(base, entries, now),
        events: [created, ...advanced].slice(0, MAX_EVENTS_IN_MEMORY),
        totalEvents: state.totalEvents + 1,
        validEvents: state.validEvents + validAdd,
        totalSimulatedValue: Math.round((state.totalSimulatedValue + valueAdd) * 100) / 100,
        categoryCounts: {
          ...state.categoryCounts,
          [created.category]: state.categoryCounts[created.category] + 1,
        },
        monitorIds: { ...state.monitorIds, [created.category]: created.id },
        processRate: computeProcessRate(state.speed, seed.rateRoll),
        toast,
        cue,
      }
    }

    case 'toggleCategory': {
      if (!state.permissions.categories.includes(action.id)) return state
      const active = state.activeCategories
      if (active.includes(action.id)) {
        if (active.length === 1) {
          const seq = state.seq + 1
          const base: SimState = { ...state, seq, cue: { id: seq, kind: 'error' } }
          return {
            ...base,
            ...withLines(
              base,
              [{ tone: 'amber', text: '> DEBE HABER AL MENOS UNA CATEGORÍA ACTIVA' }],
              action.now,
            ),
          }
        }
        return { ...state, activeCategories: active.filter((id) => id !== action.id) }
      }
      return {
        ...state,
        activeCategories: CATEGORY_IDS.filter((id) => id === action.id || active.includes(id)),
      }
    }

    case 'setSpeed': {
      if (state.speed === action.speed || !state.permissions.speeds.includes(action.speed)) return state
      const next: SimState = {
        ...state,
        speed: action.speed,
        processRate: state.status === 'running' ? computeProcessRate(action.speed, 0.5) : 0,
      }
      return {
        ...next,
        ...withLines(
          next,
          [
            {
              tone: 'slate',
              text: `> POWER ADJUSTED: ${SPEEDS[action.speed].label} ${SPEEDS[action.speed].name}`,
            },
          ],
          action.now,
        ),
      }
    }

    case 'toggleReviewed':
      return {
        ...state,
        events: state.events.map((event) =>
          event.id === action.id ? { ...event, reviewed: !event.reviewed } : event,
        ),
      }

    case 'setSound':
      return { ...state, soundEnabled: action.enabled }

    case 'setRecordingValue':
      return { ...state, totalSimulatedValue: action.value, recordingBaseValue: action.value }

    case 'setRecordingTime':
      return { ...state, activeSeconds: action.seconds, recordingBaseSeconds: action.seconds }

    case 'setRecordingHits':
      return {
        ...state,
        totalEvents: action.hits,
        validEvents: action.hits,
        recordingBaseHits: action.hits,
        categoryCounts: rebaseCategoryCounts(state.categoryCounts, action.hits, state.activeCategories),
      }

    default:
      return state
  }
}

function toPersisted(state: SimState): DemoState {
  return {
    activeCategories: state.activeCategories,
    totalEvents: state.totalEvents,
    validEvents: state.validEvents,
    totalSimulatedValue: state.totalSimulatedValue,
    recordingBaseValue: state.recordingBaseValue,
    recordingBaseSeconds: state.recordingBaseSeconds,
    recordingBaseHits: state.recordingBaseHits,
    activeSeconds: state.activeSeconds,
    eventHistory: state.events,
    categoryCounts: state.categoryCounts,
    soundEnabled: state.soundEnabled,
    speed: state.speed,
  }
}

const PERSIST_INTERVAL_MS = 1500

/**
 * `userId` aísla la persistencia local de cada cliente. `recordingUserId` activa el Modo
 * Grabación DEMO con su ritmo irregular independiente de la potencia.
 */
export function useSimulation(
  permissions: Permissions = ALL_PERMISSIONS,
  userId: string | null = null,
  recordingUserId: string | null = null,
) {
  const [state, dispatch] = useReducer(reducer, { permissions, recordingUserId }, lazyInit)
  const [storageReady, setStorageReady] = useState(false)
  const recording = recordingUserId !== null
  const basicPower = !recording && isBasicPower(state.speed) ? state.speed : null
  const storageScope = recordingUserId ? `recording.${recordingUserId}` : userId ? `user.${userId}` : null
  const { snapshot, unavailable, recordHit, reviewHit } = useBasicProfileLedger(storageScope, !recording)
  const { play } = useSound(state.soundEnabled)

  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    const persisted = loadDemoState(storageScope)
    if (persisted) dispatch({ type: 'hydrate', persisted })
    setStorageReady(true)
  }, [storageScope])

  useEffect(() => {
    dispatch({ type: 'applyPermissions', permissions })
  }, [permissions])

  const isRunning = state.status === 'running'
  const isPaused = state.status === 'paused'

  const generateEvent = useCallback(() => {
    dispatch({ type: 'tick', seed: createEventSeed(), now: Date.now() })
  }, [])

  const generateRecordingEvent = useCallback(() => {
    dispatch({ type: 'tick', seed: createEventSeed(), now: Date.now(), recording: true })
  }, [])

  const generateBasicProfileEvent = useCallback(async () => {
    if (basicPower === null) return
    const seed = createEventSeed()
    const hit = await recordHit(basicPower, () => {
      const current = stateRef.current
      return current.status === 'running' && current.speed === basicPower ? current.activeCategories : []
    }, seed)
    if (hit) dispatch({ type: 'basicHitRecorded', event: hit, rateRoll: seed.rateRoll })
  }, [basicPower, recordHit])

  const normalIntervalMs = recording || basicPower !== null ? null : SPEEDS[state.speed].intervalMs

  useEffect(() => {
    if (!isRunning) return
    if (normalIntervalMs !== null) {
      const id = window.setInterval(generateEvent, normalIntervalMs)
      return () => window.clearInterval(id)
    }
    let timer: number | undefined
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (basicPower !== null) void generateBasicProfileEvent()
        else generateRecordingEvent()
        schedule()
      }, basicPower !== null ? nextBasicProfileIntervalMs() : nextDemoIntervalMs())
    }
    schedule()
    return () => window.clearTimeout(timer)
  }, [basicPower, isRunning, normalIntervalMs, generateEvent, generateBasicProfileEvent, generateRecordingEvent])

  useEffect(() => {
    if (!isRunning) return
    const id = window.setInterval(() => dispatch({ type: 'second' }), 1000)
    return () => window.clearInterval(id)
  }, [isRunning])

  useEffect(() => {
    if (!storageReady) return
    const save = () => saveDemoState(toPersisted(stateRef.current), storageScope)
    const id = window.setInterval(save, PERSIST_INTERVAL_MS)
    window.addEventListener('pagehide', save)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [storageScope, storageReady])

  useEffect(() => {
    if (!storageReady) return
    saveDemoState(toPersisted(stateRef.current), storageScope)
  }, [storageScope, state.status, state.speed, state.activeCategories, state.soundEnabled, storageReady])

  const cueId = state.cue?.id
  const cueKind = state.cue?.kind
  useEffect(() => {
    if (cueId !== undefined && cueKind) play(cueKind)
    // Solo reproducir cuando llega una señal nueva.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cueId])

  const start = useCallback(() => {
    if (stateRef.current.activeCategories.length === 0) return
    dispatch({ type: 'start', now: Date.now() })
    play('start')
  }, [play])

  const pause = useCallback(() => {
    dispatch({ type: 'pause', now: Date.now() })
    play('pause')
  }, [play])

  const resume = useCallback(() => {
    dispatch({ type: 'start', now: Date.now() })
    play('start')
  }, [play])

  const reset = useCallback(() => {
    dispatch({ type: 'reset' })
    play('reset')
  }, [play])

  const toggleCategory = useCallback((id: CategoryId) => {
    dispatch({ type: 'toggleCategory', id, now: Date.now() })
  }, [])

  const setSpeed = useCallback((speed: SpeedMultiplier) => {
    dispatch({ type: 'setSpeed', speed, now: Date.now() })
  }, [])

  const toggleReviewed = useCallback((id: string) => {
    if (!recording && snapshot?.recentHits.some((event) => event.id === id)) void reviewHit(id)
    else dispatch({ type: 'toggleReviewed', id })
  }, [recording, reviewHit, snapshot])

  const setSoundEnabled = useCallback(
    (enabled: boolean) => {
      dispatch({ type: 'setSound', enabled })
      if (enabled) play('toggle', { force: true })
    },
    [play],
  )

  const setRecordingValue = useCallback(
    (value: number) => {
      if (!recording || !Number.isFinite(value) || value < 0) return
      const nextValue = Math.round(value * 100) / 100
      stateRef.current = {
        ...stateRef.current,
        totalSimulatedValue: nextValue,
        recordingBaseValue: nextValue,
      }
      saveDemoState(toPersisted(stateRef.current), storageScope)
      dispatch({ type: 'setRecordingValue', value: nextValue })
    },
    [recording, storageScope],
  )

  const setRecordingTime = useCallback(
    (seconds: number) => {
      if (!recording || !Number.isSafeInteger(seconds) || seconds < 0) return
      stateRef.current = {
        ...stateRef.current,
        activeSeconds: seconds,
        recordingBaseSeconds: seconds,
      }
      saveDemoState(toPersisted(stateRef.current), storageScope)
      dispatch({ type: 'setRecordingTime', seconds })
    },
    [recording, storageScope],
  )

  const setRecordingHits = useCallback(
    (hits: number) => {
      if (!recording || !Number.isSafeInteger(hits) || hits < 0 || hits > 9999999) return
      stateRef.current = {
        ...stateRef.current,
        totalEvents: hits,
        validEvents: hits,
        recordingBaseHits: hits,
        categoryCounts: rebaseCategoryCounts(stateRef.current.categoryCounts, hits, stateRef.current.activeCategories),
      }
      saveDemoState(toPersisted(stateRef.current), storageScope)
      dispatch({ type: 'setRecordingHits', hits })
    },
    [recording, storageScope],
  )

  const categoryCounts = useMemo(() => {
    if (recording || !snapshot) return state.categoryCounts
    const totals = { ...state.categoryCounts }
    for (const id of CATEGORY_IDS) totals[id] += snapshot.categoryCounts[id]
    return totals
  }, [recording, snapshot, state.categoryCounts])
  const events = useMemo(() => {
    if (recording || !snapshot?.recentHits.length) return state.events
    return [...snapshot.recentHits, ...state.events].sort((a, b) => b.timestamp - a.timestamp).slice(0, MAX_EVENTS_IN_MEMORY)
  }, [recording, snapshot, state.events])
  const totalProcessed = useMemo(
    () => events.filter((e) => e.status === 'VERIFIED' || e.status === 'REJECTED').length,
    [events],
  )
  const cappedHistory = recording ? null : snapshot
  const dailyBudget = basicPower === null ? null : {
    power: basicPower,
    spentCents: snapshot?.spentCents[basicPower] ?? null,
    capCents: basicProfileDailyCapCents(state.activeCategories, basicPower),
    unavailable,
  }

  return {
    state: {
      ...state,
      events,
      categoryCounts,
      totalEvents: state.totalEvents + (cappedHistory?.hitCount ?? 0),
      validEvents: state.validEvents + (cappedHistory?.hitCount ?? 0),
      totalSimulatedValue: (Math.round(state.totalSimulatedValue * 100) + (cappedHistory?.lifetimeCents ?? 0)) / 100,
    },
    dailyBudget,
    isRunning,
    isPaused,
    totalProcessed,
    start,
    pause,
    resume,
    reset,
    toggleCategory,
    setSpeed,
    toggleReviewed,
    setSoundEnabled,
    setRecordingValue,
    setRecordingTime,
    setRecordingHits,
    generateEvent,
  }
}
