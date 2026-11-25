import {
  BASIC_X1_PROFILE,
  CATEGORY_IDS,
  DEFAULT_ACTIVE_CATEGORIES,
  MAX_EVENTS_PERSISTED,
  argentinaDayKey,
  isCategoryId,
  isSpeed,
  legacyBasicProfileSpentCents,
} from '@/lib/simulation'
import type { CategoryId, DemoState, EventStatus, SimEvent } from '@/lib/types'

const STATE_KEY = 'bullion.demo.state.v1'
const SESSION_KEY = 'bullion.demo.user'
const EVENT_STATUSES: EventStatus[] = ['QUEUED', 'PROCESSING', 'VERIFIED', 'REJECTED']

export const USERNAME_MAX_LENGTH = 24

export function emptyCategoryCounts(): Record<CategoryId, number> {
  return { BTC: 0, ETH: 0, LTC: 0, DOGE: 0, SOL: 0, XMR: 0 }
}

export function createDefaultDemoState(): DemoState {
  return {
    activeCategories: DEFAULT_ACTIVE_CATEGORIES,
    totalEvents: 0,
    validEvents: 0,
    totalSimulatedValue: 0,
    recordingBaseValue: 0,
    recordingBaseSeconds: 0,
    recordingBaseHits: 0,
    activeSeconds: 0,
    eventHistory: [],
    categoryCounts: emptyCategoryCounts(),
    soundEnabled: false,
    speed: 1,
  }
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function safeCount(value: unknown): number {
  return isFiniteNumber(value) && value >= 0 ? Math.floor(value) : 0
}

function parseEvent(raw: unknown): SimEvent | null {
  if (typeof raw !== 'object' || raw === null) return null
  const e = raw as Record<string, unknown>
  if (
    typeof e.id !== 'string' ||
    !/^(EVT|SIM)-[0-9A-F]{10}$/.test(e.id) ||
    !isCategoryId(e.category) ||
    !isFiniteNumber(e.timestamp) ||
    !isFiniteNumber(e.amount) ||
    !isFiniteNumber(e.value) ||
    typeof e.status !== 'string' ||
    !EVENT_STATUSES.includes(e.status as EventStatus)
  ) {
    return null
  }
  const status = e.status as EventStatus
  return {
    id: e.id,
    timestamp: e.timestamp,
    category: e.category,
    amount: e.amount,
    value: e.value,
    // Los eventos pendientes de una sesión anterior se consideran cerrados.
    status: status === 'REJECTED' ? 'REJECTED' : 'VERIFIED',
    reviewed: e.reviewed === true,
    important: false,
    willFail: false,
  }
}

/** El Modo Grabación DEMO usa una clave propia por usuario; el resto conserva la clave original. */
function stateKey(scope?: string | null): string {
  return scope ? `${STATE_KEY}.${scope}` : STATE_KEY
}

/** Lee y valida el estado DEMO. Devuelve null si no existe o es inválido. */
export function loadDemoState(scope?: string | null): DemoState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(stateKey(scope))
    if (!raw) return null
    const data: unknown = JSON.parse(raw)
    if (typeof data !== 'object' || data === null) return null
    const d = data as Record<string, unknown>

    const categories = Array.isArray(d.activeCategories)
      ? CATEGORY_IDS.filter((id) => (d.activeCategories as unknown[]).includes(id))
      : []
    const counts = emptyCategoryCounts()
    if (typeof d.categoryCounts === 'object' && d.categoryCounts !== null) {
      const stored = d.categoryCounts as Record<string, unknown>
      for (const id of CATEGORY_IDS) counts[id] = safeCount(stored[id])
    }
    const history = Array.isArray(d.eventHistory)
      ? d.eventHistory
          .map(parseEvent)
          .filter((e): e is SimEvent => e !== null)
          .slice(0, MAX_EVENTS_PERSISTED)
      : []

    return {
      activeCategories: categories.length > 0 ? categories : DEFAULT_ACTIVE_CATEGORIES,
      totalEvents: safeCount(d.totalEvents),
      validEvents: safeCount(d.validEvents),
      totalSimulatedValue:
        isFiniteNumber(d.totalSimulatedValue) && d.totalSimulatedValue >= 0
          ? d.totalSimulatedValue
          : 0,
      recordingBaseValue:
        isFiniteNumber(d.recordingBaseValue) && d.recordingBaseValue >= 0
          ? d.recordingBaseValue
          : 0,
      recordingBaseSeconds: safeCount(d.recordingBaseSeconds),
      recordingBaseHits: safeCount(d.recordingBaseHits),
      activeSeconds: safeCount(d.activeSeconds),
      eventHistory: history,
      categoryCounts: counts,
      soundEnabled: d.soundEnabled === true,
      speed: isSpeed(d.speed) ? d.speed : 1,
    }
  } catch {
    return null
  }
}

export function saveDemoState(state: DemoState, scope?: string | null): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      stateKey(scope),
      JSON.stringify({
        ...state,
        eventHistory: state.eventHistory.slice(0, MAX_EVENTS_PERSISTED),
      }),
    )
  } catch {
    // Almacenamiento no disponible o lleno: la demo sigue funcionando en memoria.
  }
}

export async function updateBasicProfileBudget(
  scope: string | null,
  createHit?: (timestamp: number, spentCents: number) => SimEvent | null,
  clock = Date.now,
): Promise<SimEvent | null> {
  if (typeof window === 'undefined' || !window.navigator.locks) return null
  const key = `${stateKey(scope)}.power-x1-budget`
  try {
    // Reservar antes de mostrar el HIT evita volver a gastar el cupo al recargar o desde otra pestaña.
    return await window.navigator.locks.request(key, () => {
      const timestamp = clock()
      const day = argentinaDayKey(timestamp)
      const raw = window.localStorage.getItem(key)
      const stored = raw === null ? null : JSON.parse(raw) as { day: string; spentCents: number }
      if (raw !== null && (
        !stored || typeof stored.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(stored.day) || stored.day > day ||
        !Number.isSafeInteger(stored.spentCents) || stored.spentCents < 0 || stored.spentCents > BASIC_X1_PROFILE.dailyMaxCents
      )) return null

      const spentCents = stored
        ? (stored.day === day ? stored.spentCents : 0)
        : legacyBasicProfileSpentCents(loadDemoState(scope)?.eventHistory ?? [], day)
      const event = createHit?.(timestamp, spentCents) ?? null
      const nextSpentCents = spentCents + (event ? Math.round(event.value * 100) : 0)
      if (!Number.isSafeInteger(nextSpentCents) || nextSpentCents < spentCents || nextSpentCents > BASIC_X1_PROFILE.dailyMaxCents) return null
      if (stored?.day !== day || event) {
        window.localStorage.setItem(key, JSON.stringify({ day, spentCents: nextSpentCents }))
      }
      return event
    })
  } catch {
    // Sin persistencia no se emiten HITS de x1: no se puede comprobar ni reservar el cupo.
    return null
  }
}

/** Limpia y valida un nombre DEMO. Devuelve cadena vacía si no es válido. */
export function sanitizeUsername(input: string): string {
  return input
    .replace(/[^\p{L}\p{N} ._-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, USERNAME_MAX_LENGTH)
}

export function loadSessionUser(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const name = sanitizeUsername(window.sessionStorage.getItem(SESSION_KEY) ?? '')
    return name || null
  } catch {
    return null
  }
}

/** Solo se guarda el nombre DEMO; nunca contraseñas. */
export function saveSessionUser(name: string): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, name)
  } catch {
    // Sin sessionStorage la sesión dura mientras la pestaña esté montada.
  }
}

export function clearSessionUser(): void {
  try {
    window.sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // Nada que limpiar.
  }
}
