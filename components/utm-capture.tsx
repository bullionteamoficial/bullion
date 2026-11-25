'use client'

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'bullion:utm:v1'
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const

type Stored = Partial<Record<(typeof KEYS)[number], string>>

function readStored(): Stored {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Stored) : {}
  } catch {
    return {}
  }
}

/** Keeps campaign parameters from the landing URL so the later request can be attributed. */
export function UtmCapture() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const found: Stored = {}
    for (const key of KEYS) {
      const value = params.get(key)
      if (value) found[key] = value.slice(0, 100)
    }
    if (Object.keys(found).length === 0) {
      // Some Instagram promotions use a clean URL without UTM parameters.
      // Classify only a verifiable external Instagram referrer; never call it
      // paid traffic without an explicit UTM campaign.
      try {
        const ref = document.referrer ? new URL(document.referrer) : null
        const host = ref?.hostname.toLowerCase() ?? ''
        if (host === 'instagram.com' || host.endsWith('.instagram.com')) {
          const existing = readStored()
          if (!existing.utm_source) {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
              utm_source: 'instagram', utm_medium: 'referral',
            }))
          }
        }
      } catch { /* Attribution is best effort; do not affect visitors. */ }
      return
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(found))
    } catch {
      // Storage can be unavailable (private mode); attribution is best effort.
    }
  }, [])
  return null
}

/** Hidden inputs that carry the stored campaign into a server action. Sanitized again on the server. */
export function UtmFields() {
  const [stored, setStored] = useState<Stored>({})
  useEffect(() => {
    setStored(readStored())
  }, [])
  return (
    <>
      {KEYS.map(key => (
        <input key={key} type="hidden" name={key} value={stored[key] ?? ''} />
      ))}
    </>
  )
}

export function storedCampaign(): string | undefined {
  return readStored().utm_campaign
}
