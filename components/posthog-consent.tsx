'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/components/language-provider'
import {
  measurementConsent, posthogAvailable, updateMeasurementConsent,
  captureBullionEvent, type MeasurementConsent,
} from '@/lib/posthog-lite'

/** Explicit opt-in before any PostHog network request; revocable in place. */
export function PostHogConsent() {
  const { lang } = useLanguage()
  const [choice, setChoice] = useState<MeasurementConsent>('declined')
  const [ready, setReady] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    setChoice(measurementConsent())
    setReady(true)
    const sync = () => setChoice(measurementConsent())
    window.addEventListener('bullion:measurement-consent', sync)
    return () => window.removeEventListener('bullion:measurement-consent', sync)
  }, [])

  if (!posthogAvailable() || !ready) return null
  const decide = (next: Exclude<MeasurementConsent, null>) => {
    updateMeasurementConsent(next)
    setChoice(measurementConsent())
    setExpanded(false)
    if (next === 'accepted') captureBullionEvent('analytics_opt_in', { area: 'privacy' })
  }
  if (choice && !expanded) {
    return (
      <button type="button" onClick={() => setExpanded(true)}
        className="fixed bottom-3 left-3 z-40 rounded-full border border-white/20 bg-[#161619] px-3 py-2 text-[11px] text-muted-foreground shadow-md hover:text-foreground">
        {lang === 'es' ? 'Privacidad y medición' : 'Privacy & analytics'}
      </button>
    )
  }

  return (
    <div role="region" aria-label={lang === 'es' ? 'Preferencias de medición' : 'Analytics preferences'}
      className="fixed bottom-3 left-3 right-3 z-40 max-w-md rounded-2xl border border-gold/25 bg-[#151517] p-4 text-sm text-foreground shadow-xl sm:right-auto">
      <p className="font-semibold">{lang === 'es' ? 'Ayudanos a mejorar BULLION' : 'Help us improve BULLION'}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {lang === 'es'
          ? '¿Nos permitís medir clics y categorías de errores con un ID seudónimo mediante PostHog? No grabamos pantallas ni formularios. Podés cambiar tu elección acá mismo.'
          : 'Allow pseudonymous click and error-category analytics with PostHog? We do not record screens or forms. You can change your choice here.'}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => decide('accepted')}
          className="rounded-full bg-gold px-4 py-2 text-xs font-semibold text-black">
          {lang === 'es' ? 'Permitir' : 'Allow'}
        </button>
        <button type="button" onClick={() => decide('declined')}
          className="rounded-full border border-white/25 px-4 py-2 text-xs font-medium">
          {lang === 'es' ? 'No permitir' : 'Decline'}
        </button>
      </div>
    </div>
  )
}

/** Browser exception type only, never raw message, URL, stack or user details. */
export function ClientErrorMonitor() {
  useEffect(() => {
    if (!posthogAvailable()) return
    const report = () => {
      const area = window.location.pathname.split('/')[1] || 'home'
      const safeArea = /^(home|dashboard|plans|login|register|admin|checkout)$/.test(area) ? area : 'other'
      captureBullionEvent('client_error', { area: safeArea, kind: 'browser' })
    }
    window.addEventListener('error', report)
    window.addEventListener('unhandledrejection', report)
    return () => {
      window.removeEventListener('error', report)
      window.removeEventListener('unhandledrejection', report)
    }
  }, [])
  return null
}

/** Captures only coarse page categories, once measurement permission has been granted.
 * No screen recording, raw paths, query parameters or personal details are sent.
 */
export function ConsentedPageAnalytics() {
  const pathname = usePathname()
  useEffect(() => {
    if (!posthogAvailable()) return
    const capture = () => {
      if (measurementConsent() !== 'accepted') return
      const segment = pathname.split('/').filter(Boolean)[0] || 'home'
      const area = /^(home|dashboard|plans|login|register|checkout|help|contact|medicion|how-it-works)$/.test(segment)
        ? segment : 'other'
      captureBullionEvent('page_view', { area })
    }
    capture()
    window.addEventListener('bullion:measurement-consent', capture)
    return () => window.removeEventListener('bullion:measurement-consent', capture)
  }, [pathname])
  return null
}
