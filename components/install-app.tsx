'use client'

import { useId, useState, useSyncExternalStore } from 'react'
import { Download } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { getInstallSnapshot, getServerInstallSnapshot, promptInstall, subscribeInstall } from '@/lib/pwa'
import type { Lang } from '@/lib/content'

const COPY: Record<Lang, { install: string; howTitle: string; ios: string }> = {
  en: {
    install: 'Install BULLION',
    howTitle: 'Install on iPhone or iPad',
    ios: 'Open this page in Safari, tap Share, then choose Add to Home Screen.',
  },
  es: {
    install: 'Instalar BULLION',
    howTitle: 'Instalar en iPhone o iPad',
    ios: 'Abre esta página en Safari, toca Compartir y elige Añadir a pantalla de inicio.',
  },
}

export function InstallApp({ className = '', onInstalled }: { className?: string; onInstalled?: () => void }) {
  const { lang } = useLanguage()
  const { mode } = useSyncExternalStore(subscribeInstall, getInstallSnapshot, getServerInstallSnapshot)
  const [showSteps, setShowSteps] = useState(false)
  const stepsId = useId()
  const copy = COPY[lang]

  if (mode === 'installed' || mode === 'unavailable') return null

  async function handleClick() {
    if (mode === 'prompt') {
      const accepted = await promptInstall()
      if (accepted) onInstalled?.()
      return
    }
    setShowSteps((value) => !value)
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        aria-expanded={mode === 'ios' ? showSteps : undefined}
        aria-controls={mode === 'ios' ? stepsId : undefined}
        className={className}
      >
        <Download className="size-4" aria-hidden="true" />
        {copy.install}
      </button>
      {mode === 'ios' && showSteps ? (
        <p id={stepsId} className="mt-2 max-w-xs text-xs leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">{copy.howTitle}. </span>
          {copy.ios}
        </p>
      ) : null}
    </div>
  )
}
