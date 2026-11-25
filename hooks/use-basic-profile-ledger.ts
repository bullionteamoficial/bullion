'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import {
  readBasicProfileSnapshot,
  recordBasicProfileHit,
  toggleBasicProfileHitReviewed,
  type BasicProfileSnapshot,
} from '@/lib/basic-profile-ledger'
import { argentinaDayKey, type BasicPower, type EventSeed } from '@/lib/simulation'
import type { CategoryId } from '@/lib/types'

export function useBasicProfileLedger(scope: string | null, enabled: boolean) {
  const [snapshot, setSnapshot] = useState<BasicProfileSnapshot | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const notify = useRef<(() => void) | null>(null)

  useEffect(() => {
    setSnapshot(null)
    setUnavailable(false)
    if (!enabled) return
    let active = true
    let revision = 0
    let lastRefresh = 0
    let lastDay = ''
    const refresh = async () => {
      const now = Date.now()
      lastRefresh = now
      lastDay = argentinaDayKey(now)
      const request = ++revision
      try {
        const data = await readBasicProfileSnapshot(scope)
        if (active && request === revision) {
          setSnapshot(data)
          setUnavailable(false)
        }
      } catch {
        if (active && request === revision) setUnavailable(true)
      }
    }

    let channel: BroadcastChannel | undefined
    try {
      channel = new BroadcastChannel(`bullion.simulation.basic-powers.${scope ?? 'anonymous'}`)
      channel.onmessage = () => void refresh()
    } catch {
      // El reloj también actualiza el historial si no hay canal entre pestañas.
    }
    notify.current = () => {
      channel?.postMessage('updated')
      void refresh()
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    const timer = window.setInterval(() => {
      const now = Date.now()
      if (document.visibilityState === 'visible' && (now - lastRefresh >= 30_000 || argentinaDayKey(now) !== lastDay)) void refresh()
    }, 1_000)
    window.addEventListener('focus', onVisible)
    document.addEventListener('visibilitychange', onVisible)
    void refresh()

    return () => {
      active = false
      notify.current = null
      channel?.close()
      window.clearInterval(timer)
      window.removeEventListener('focus', onVisible)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [enabled, scope])

  const recordHit = useCallback(async (power: BasicPower, getActiveCategories: () => readonly CategoryId[], seed: EventSeed) => {
    try {
      const hit = await recordBasicProfileHit(scope, power, getActiveCategories, seed)
      notify.current?.()
      return hit
    } catch {
      setUnavailable(true)
      return null
    }
  }, [scope])

  const reviewHit = useCallback(async (id: string) => {
    try {
      if (await toggleBasicProfileHitReviewed(scope, id)) notify.current?.()
    } catch {
      setUnavailable(true)
    }
  }, [scope])

  return { snapshot, unavailable, recordHit, reviewHit }
}
