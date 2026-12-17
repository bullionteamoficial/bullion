'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import { dictionaries, type Dict, type Lang } from '@/lib/content'

export type LanguagePreference = 'auto' | Lang

type LanguageContextValue = {
  lang: Lang
  preference: LanguagePreference
  ready: boolean
  setLang: (lang: Lang) => void
  setPreference: (preference: LanguagePreference) => void
  t: Dict
}

const DEFAULT_LANGUAGE_STORAGE_KEY = 'bullion-language'
const LanguageContext = createContext<LanguageContextValue | null>(null)

function preferredBrowserLanguage(): Lang {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
  const preferred = languages.find((language) => language && /^[a-z]{2}/i.test(language))
  return preferred?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function LanguageProvider({
  children,
  storageKey = DEFAULT_LANGUAGE_STORAGE_KEY,
  initialLang,
}: {
  children: React.ReactNode
  storageKey?: string
  initialLang?: Lang
}) {
  // Keep SSR and first hydration consistent; resolve the visitor's preference in the browser.
  const [lang, setLanguage] = useState<Lang>(initialLang ?? 'en')
  const [preference, setStoredPreference] = useState<LanguagePreference>('auto')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let saved: string | null = null
    try {
      saved = window.localStorage.getItem(storageKey)
    } catch {
      // Browsers with restricted storage can still use language detection.
    }
    const nextPreference: LanguagePreference = saved === 'es' || saved === 'en' ? saved : 'auto'
    setStoredPreference(nextPreference)
    setLanguage(initialLang ?? (nextPreference === 'auto' ? preferredBrowserLanguage() : nextPreference))
    setReady(true)
  }, [initialLang, storageKey])

  useEffect(() => {
    if (initialLang || preference !== 'auto') return
    const syncBrowserLanguage = () => setLanguage(preferredBrowserLanguage())
    window.addEventListener('languagechange', syncBrowserLanguage)
    return () => window.removeEventListener('languagechange', syncBrowserLanguage)
  }, [initialLang, preference])

  const pathname = usePathname()
  useEffect(() => {
    const academyLocale = /^\/academy\/(en|es)(?:\/|$)/.exec(pathname ?? '')?.[1]
    document.documentElement.lang = academyLocale ?? lang
  }, [lang, pathname])

  const setPreference = useCallback((next: LanguagePreference) => {
    setStoredPreference(next)
    setLanguage(next === 'auto' ? preferredBrowserLanguage() : next)
    try {
      if (next === 'auto') window.localStorage.removeItem(storageKey)
      else window.localStorage.setItem(storageKey, next)
    } catch {
      // Selection still works when storage is unavailable.
    }
  }, [storageKey])

  const setLang = useCallback((next: Lang) => setPreference(next), [setPreference])

  const value = useMemo(
    () => ({ lang, preference, ready, setLang, setPreference, t: dictionaries[lang] }),
    [lang, preference, ready, setLang, setPreference],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
