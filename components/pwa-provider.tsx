'use client'

import { useEffect } from 'react'
import { startInstallTracking } from '@/lib/pwa'

export function PwaProvider() {
  useEffect(() => {
    startInstallTracking()

    // The worker only caches versioned static assets, so it stays off in development to avoid stale chunks.
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {
      // The site works normally without offline support.
    })
  }, [])

  return null
}
