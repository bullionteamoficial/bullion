'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/components/language-provider'
import { measurementConsent, posthogAvailable, updateMeasurementConsent, type MeasurementConsent } from '@/lib/posthog-lite'

export function PostHogPrivacyStatus() {
  const { lang } = useLanguage()
  const [consent, setConsent] = useState<MeasurementConsent>(null)
  useEffect(() => { setConsent(measurementConsent()) }, [])
  const es = lang === 'es'
  if (!posthogAvailable()) return (
    <p className="rounded-xl border border-white/15 p-4">
      {es ? 'PostHog no está activado actualmente en esta web.' : 'PostHog is not currently enabled on this site.'}
    </p>
  )
  return (
    <div className="rounded-xl border border-gold/25 p-4">
      <p>{es ? 'Tu preferencia actual:' : 'Your current preference:'}{' '}
        <strong className="text-foreground">{consent === 'accepted' ? (es ? 'Permitido' : 'Allowed') : consent === 'declined' ? (es ? 'Rechazado' : 'Declined') : (es ? 'Sin decidir' : 'Not chosen')}</strong>
      </p>
      <div className="mt-3 flex gap-3">
        <button type="button" onClick={() => { updateMeasurementConsent('accepted'); setConsent(measurementConsent()) }}
          className="rounded-full border border-gold/40 px-4 py-2 text-xs font-semibold text-gold">
          {es ? 'Permitir' : 'Allow'}
        </button>
        <button type="button" onClick={() => { updateMeasurementConsent('declined'); setConsent(measurementConsent()) }}
          className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-foreground">
          {es ? 'Rechazar / revocar' : 'Decline / revoke'}
        </button>
      </div>
    </div>
  )
}
