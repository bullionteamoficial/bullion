import {
  argentinaDayKey,
  buildBasicProfileEvent,
  MAX_EVENTS_IN_MEMORY,
  type BasicPower,
  type EventSeed,
} from '@/lib/simulation'
import { emptyCategoryCounts, readLegacyX1Budget } from '@/lib/storage'
import type { CategoryId, SimEvent } from '@/lib/types'

export interface BasicProfileTotals {
  day: string
  spentCents: Record<BasicPower, number>
  lifetimeCents: number
  hitCount: number
  categoryCounts: Record<CategoryId, number>
}

export type BasicProfileSnapshot = Pick<BasicProfileTotals, 'lifetimeCents' | 'hitCount' | 'categoryCounts'> & {
  recentHits: SimEvent[]
}
type StoredHit = { scope: string; id: string; sequence: number; power: BasicPower; event: SimEvent }

const DATABASE = 'bullion.simulation.basic-powers'
const TOTALS = 'totals'
const HITS = 'hits'
let connection: Promise<IDBDatabase> | undefined

function openLedger(): Promise<IDBDatabase> {
  if (!connection) {
    connection = new Promise<IDBDatabase>((resolve, reject) => {
      const request = window.indexedDB.open(DATABASE, 1)
      request.onupgradeneeded = () => {
        request.result.createObjectStore(TOTALS)
        const hits = request.result.createObjectStore(HITS, { keyPath: ['scope', 'id'] })
        hits.createIndex('sequence', ['scope', 'sequence'], { unique: true })
      }
      request.onsuccess = () => {
        const db = request.result
        db.onversionchange = () => {
          db.close()
          connection = undefined
        }
        resolve(db)
      }
      request.onerror = () => reject(request.error)
    }).catch((error) => {
      connection = undefined
      throw error
    })
  }
  return connection
}

export function createBasicProfileTotals(day: string, x1Spent = 0): BasicProfileTotals {
  return { day, spentCents: { 1: x1Spent, 2: 0 }, lifetimeCents: 0, hitCount: 0, categoryCounts: emptyCategoryCounts() }
}

export function rollBasicProfileDay(totals: BasicProfileTotals, day: string): BasicProfileTotals {
  return day > totals.day ? { ...totals, day, spentCents: { 1: 0, 2: 0 } } : totals
}

export function nextBasicProfileHit(
  totals: BasicProfileTotals,
  power: BasicPower,
  activeCategories: readonly CategoryId[],
  seed: EventSeed,
  timestamp: number,
): { event: SimEvent; totals: BasicProfileTotals } | null {
  const day = argentinaDayKey(timestamp)
  if (day < totals.day) return null
  const current = rollBasicProfileDay(totals, day)
  const event = buildBasicProfileEvent(seed, activeCategories, timestamp, current.spentCents[power], power)
  if (!event) return null
  const cents = Math.round(event.value * 100)
  return {
    event,
    totals: {
      ...current,
      spentCents: { ...current.spentCents, [power]: current.spentCents[power] + cents },
      lifetimeCents: current.lifetimeCents + cents,
      hitCount: current.hitCount + 1,
      categoryCounts: { ...current.categoryCounts, [event.category]: current.categoryCounts[event.category] + 1 },
    },
  }
}

async function withBasicProfileLedger<T>(
  scope: string | null,
  operation: (totals: BasicProfileTotals, totalsStore: IDBObjectStore, hits: IDBObjectStore, key: string, now: number, finish: (result: T) => void) => void,
  clock = Date.now,
): Promise<T> {
  const db = await openLedger()
  const key = scope ?? 'anonymous'
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction([TOTALS, HITS], 'readwrite')
    const totalsStore = tx.objectStore(TOTALS)
    const hits = tx.objectStore(HITS)
    let result: T
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(tx.error ?? new Error('Simulation history transaction aborted'))
    const request = totalsStore.get(key)
    request.onsuccess = () => {
      try {
        const now = clock()
        const stored = request.result as BasicProfileTotals | undefined
        let initial = stored
        if (!initial) {
          const legacy = readLegacyX1Budget(scope, now)
          initial = createBasicProfileTotals(legacy.day, legacy.spentCents)
        }
        const current = rollBasicProfileDay(initial, argentinaDayKey(now))
        if (current !== stored) totalsStore.put(current, key)
        operation(current, totalsStore, hits, key, now, (value) => { result = value })
      } catch (error) {
        tx.abort()
        reject(error)
      }
    }
  })
}

export function readBasicProfileSnapshot(scope: string | null, clock = Date.now): Promise<BasicProfileSnapshot> {
  return withBasicProfileLedger(scope, (totals, _store, hits, key, _now, finish) => {
    const recentHits: SimEvent[] = []
    const range = IDBKeyRange.bound([key, 1], [key, Number.MAX_SAFE_INTEGER])
    const request = hits.index('sequence').openCursor(range, 'prev')
    request.onsuccess = () => {
      const cursor = request.result
      if (!cursor || recentHits.length >= MAX_EVENTS_IN_MEMORY) {
        const { lifetimeCents, hitCount, categoryCounts } = totals
        finish({ lifetimeCents, hitCount, categoryCounts, recentHits })
        return
      }
      recentHits.push((cursor.value as StoredHit).event)
      cursor.continue()
    }
  }, clock)
}

export function recordBasicProfileHit(
  scope: string | null,
  power: BasicPower,
  getActiveCategories: () => readonly CategoryId[],
  seed: EventSeed,
  clock = Date.now,
): Promise<SimEvent | null> {
  return withBasicProfileLedger(scope, (totals, store, hits, key, now, finish) => {
    const result = nextBasicProfileHit(totals, power, getActiveCategories(), seed, now)
    if (!result) return finish(null)
    const { event } = result
    hits.add({ scope: key, id: event.id, event, sequence: result.totals.hitCount, power } satisfies StoredHit)
    store.put(result.totals, key)
    finish(event)
  }, clock)
}

export function toggleBasicProfileHitReviewed(scope: string | null, id: string): Promise<boolean> {
  return withBasicProfileLedger(scope, (_totals, _store, hits, key, _now, finish) => {
    const request = hits.get([key, id])
    request.onsuccess = () => {
      const hit = request.result as StoredHit | undefined
      if (!hit) return finish(false)
      hits.put({ ...hit, event: { ...hit.event, reviewed: !hit.event.reviewed } } satisfies StoredHit)
      finish(true)
    }
  })
}
