export type CategoryId = 'BTC' | 'ETH' | 'LTC' | 'DOGE' | 'SOL' | 'XMR'

export type SimulationStatus = 'idle' | 'running' | 'paused'

export type SpeedMultiplier = 1 | 2 | 4 | 8 | 12

export type PowerLevel = SpeedMultiplier

export const POWER_LEVELS: PowerLevel[] = [1, 2, 4, 8, 12]

export type EventStatus = 'QUEUED' | 'PROCESSING' | 'VERIFIED' | 'REJECTED'

export type TerminalTone = 'cyan' | 'green' | 'amber' | 'red' | 'slate'

export type Accent = 'cyan' | 'green' | 'amber' | 'red' | 'purple'

export interface CategoryDefinition {
  id: CategoryId
  name: string
  tag: string
  /** Nombre de variable CSS con el color de acento de la categoría. */
  colorVar: string
  /** Valor base FICTICIO por unidad simulada. */
  unitValue: number
  minAmount: number
  maxAmount: number
  decimals: number
}

export interface SimEvent {
  /** Identificador ficticio con formato SIM-XXXXXXXXXX (10 hex). */
  id: string
  timestamp: number
  category: CategoryId
  amount: number
  value: number
  status: EventStatus
  reviewed: boolean
  important: boolean
  willFail: boolean
}

export interface TerminalLine {
  id: number
  timestamp: number | null
  tone: TerminalTone
  text: string
}

export interface ToastData {
  id: number
  title: string
  detail: string
  eventId: string
}

export interface SoundCue {
  id: number
  kind: 'event' | 'error'
}

/** Estado no sensible que se guarda en localStorage. */
export interface DemoState {
  activeCategories: CategoryId[]
  totalEvents: number
  validEvents: number
  totalSimulatedValue: number
  recordingBaseValue: number
  recordingBaseSeconds: number
  recordingBaseHits: number
  activeSeconds: number
  eventHistory: SimEvent[]
  categoryCounts: Record<CategoryId, number>
  soundEnabled: boolean
  speed: SpeedMultiplier
}
