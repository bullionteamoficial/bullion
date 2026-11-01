'use client'

import { CheckCircle, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { useLanguage } from '@/components/language-provider'
import type { ToastData } from '@/lib/types'

interface ToastNotificationProps {
  toast: ToastData | null
}

const TOAST_DURATION_MS = 3200

export function ToastNotification({ toast }: ToastNotificationProps) {
  const { lang } = useLanguage()
  const [visibleId, setVisibleId] = useState<number | null>(null)
  const toastId = toast?.id

  useEffect(() => {
    if (toastId === undefined) return
    setVisibleId(toastId)
    const timer = window.setTimeout(() => setVisibleId(null), TOAST_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [toastId])

  const visible = toast !== null && visibleId === toast.id

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-50 px-3"
    >
      {visible && toast ? (
        <div
          key={toast.id}
          className="glass-panel animate-toast pointer-events-auto mx-auto w-full max-w-[26rem] p-4 [--panel-accent:var(--bullion-green)]"
        >
          <div className="flex items-start gap-3">
            <CheckCircle className="mt-0.5 size-5 shrink-0 text-neon-green" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold tracking-[0.18em] text-neon-green">{lang === 'es' && toast.title === 'HIT VALIDATED' ? 'HIT VALIDADO' : toast.title}</p>
              <p className="mt-1 text-sm font-semibold tabular-nums text-ink">{toast.detail}</p>
              <p className="mt-0.5 truncate text-[11px] tabular-nums text-dim">HIT {toast.eventId}</p>
            </div>
            <button
              type="button"
              onClick={() => setVisibleId(null)}
              aria-label={lang === 'es' ? 'Cerrar notificación' : 'Close notification'}
              className="-m-2 flex size-11 shrink-0 items-center justify-center rounded-md text-dim hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
