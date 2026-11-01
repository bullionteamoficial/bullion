'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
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

const LANGUAGE_STORAGE_KEY = 'bullion-language'
const LanguageContext = createContext<LanguageContextValue | null>(null)

function preferredBrowserLanguage(): Lang {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
  const preferred = languages.find((language) => language && /^[a-z]{2}/i.test(language))
  return preferred?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Keep SSR and first hydration consistent; resolve the visitor's preference in the browser.
  const [lang, setLanguage] = useState<Lang>('en')
  const [preference, setStoredPreference] = useState<LanguagePreference>('auto')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let saved: string | null = null
    try {
      saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    } catch {
      // Browsers with restricted storage can still use language detection.
    }
    const nextPreference: LanguagePreference = saved === 'es' || saved === 'en' ? saved : 'auto'
    setStoredPreference(nextPreference)
    setLanguage(nextPreference === 'auto' ? preferredBrowserLanguage() : nextPreference)
    setReady(true)
  }, [])

  useEffect(() => {
    if (preference !== 'auto') return
    const syncBrowserLanguage = () => setLanguage(preferredBrowserLanguage())
    window.addEventListener('languagechange', syncBrowserLanguage)
    return () => window.removeEventListener('languagechange', syncBrowserLanguage)
  }, [preference])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setPreference = useCallback((next: LanguagePreference) => {
    setStoredPreference(next)
    setLanguage(next === 'auto' ? preferredBrowserLanguage() : next)
    try {
      if (next === 'auto') window.localStorage.removeItem(LANGUAGE_STORAGE_KEY)
      else window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
    } catch {
      // Selection still works when storage is unavailable.
    }
  }, [])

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
