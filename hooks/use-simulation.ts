'use client'

import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'

import { useSound } from '@/hooks/use-sound'
import {
  CATEGORY_IDS,
  MAX_EVENTS_IN_MEMORY,
  MAX_TERMINAL_LINES,
  SPEEDS,
  buildEvent,
  computeProcessRate,
  createEventSeed,
  formatAmount,
  type EventSeed,
} from '@/lib/simulation'
import {
  createDefaultDemoState,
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
  events: SimEvent[]
  categoryCounts: Record<CategoryId, number>
  monitorIds: Record<CategoryId, string>
  terminal: TerminalLine[]
  processRate: number
  soundEnabled: boolean
  toast: ToastData | null
  cue: SoundCue | null
  seq: number
}

type Action =
  | { type: 'start'; now: number }
  | { type: 'pause'; now: number }
  | { type: 'reset' }
  | { type: 'tick'; seed: EventSeed; now: number }
  | { type: 'second' }
  | { type: 'toggleCategory'; id: CategoryId; now: number }
  | { type: 'setSpeed'; speed: SpeedMultiplier; now: number }
  | { type: 'toggleReviewed'; id: string }
  | { type: 'setSound'; enabled: boolean }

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

function createInitialState(persisted: DemoState): SimState {
  return {
    status: 'idle',
    speed: persisted.speed,
    activeCategories: persisted.activeCategories,
    activeSeconds: persisted.activeSeconds,
    totalEvents: persisted.totalEvents,
    validEvents: persisted.validEvents,
    totalSimulatedValue: persisted.totalSimulatedValue,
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

function lazyInit(): SimState {
  return createInitialState(loadDemoState() ?? createDefaultDemoState())
}

function reducer(state: SimState, action: Action): SimState {
  switch (action.type) {
    case 'start': {
      if (state.status === 'running') return state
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
      return createInitialState({
        ...fresh,
        activeCategories: state.activeCategories,
        speed: state.speed,
        soundEnabled: state.soundEnabled,
      })
    }

    case 'second': {
      if (state.status !== 'running') return state
      return { ...state, activeSeconds: state.activeSeconds + 1 }
    }

    case 'tick': {
      if (state.status !== 'running') return state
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
            text: `✓ VALIDATION COMPLETE [${event.category}] ${shortId(event.id)} | ${formatAmount(event.amount, event.category)}`,
          })
          if (outcome.cue !== 'error') outcome.cue = 'event'
          if (event.important) {
            seq += 1
            toast = {
              id: seq,
              title: 'VALIDATION COMPLETE',
              detail: formatAmount(event.amount, event.category),
              eventId: maskId(event.id),
            }
          }
          return { ...event, status: 'VERIFIED' as const }
        }
        return event
      })

      const created = buildEvent(seed, state.activeCategories, now)
      entries.push({
        tone: created.status === 'QUEUED' ? 'amber' : 'cyan',
        text: `[${created.category}] EVENT_ID: ${shortId(created.id)} | STATUS: ${
          created.status === 'QUEUED' ? 'QUEUED' : 'PROCESSING'
        }`,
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
      if (state.speed === action.speed) return state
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
              text: `> VELOCIDAD AJUSTADA: ${SPEEDS[action.speed].label} ${SPEEDS[action.speed].name}`,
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
    activeSeconds: state.activeSeconds,
    eventHistory: state.events,
    categoryCounts: state.categoryCounts,
    soundEnabled: state.soundEnabled,
    speed: state.speed,
  }
}

const PERSIST_INTERVAL_MS = 1500

export function useSimulation() {
  const [state, dispatch] = useReducer(reducer, undefined, lazyInit)
  const { play } = useSound(state.soundEnabled)

  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  const isRunning = state.status === 'running'
  const isPaused = state.status === 'paused'

  const generateEvent = useCallback(() => {
    dispatch({ type: 'tick', seed: createEventSeed(), now: Date.now() })
  }, [])

  useEffect(() => {
    if (!isRunning) return
    const id = window.setInterval(generateEvent, SPEEDS[state.speed].intervalMs)
    return () => window.clearInterval(id)
  }, [isRunning, state.speed, generateEvent])

  useEffect(() => {
    if (!isRunning) return
    const id = window.setInterval(() => dispatch({ type: 'second' }), 1000)
    return () => window.clearInterval(id)
  }, [isRunning])

  useEffect(() => {
    const save = () => saveDemoState(toPersisted(stateRef.current))
    const id = window.setInterval(save, PERSIST_INTERVAL_MS)
    window.addEventListener('pagehide', save)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [])

  useEffect(() => {
    saveDemoState(toPersisted(stateRef.current))
  }, [state.status, state.speed, state.activeCategories, state.soundEnabled])

  const cueId = state.cue?.id
  const cueKind = state.cue?.kind
  useEffect(() => {
    if (cueId !== undefined && cueKind) play(cueKind)
    // Solo reproducir cuando llega una señal nueva.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cueId])

  const start = useCallback(() => {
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
    dispatch({ type: 'toggleReviewed', id })
  }, [])

  const setSoundEnabled = useCallback(
    (enabled: boolean) => {
      dispatch({ type: 'setSound', enabled })
      if (enabled) play('toggle', { force: true })
    },
    [play],
  )

  const totalProcessed = useMemo(
    () => state.events.filter((e) => e.status === 'VERIFIED' || e.status === 'REJECTED').length,
    [state.events],
  )

  return {
    state,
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
    generateEvent,
  }
}
