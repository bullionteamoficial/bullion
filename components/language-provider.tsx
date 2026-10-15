'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { dictionaries, type Dict, type Lang } from '@/lib/content'

type LanguageContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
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

  useEffect(() => {
    let saved: string | null = null
    try {
      saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    } catch {
      // Browsers with restricted storage can still use language detection.
    }
    setLanguage(saved === 'es' || saved === 'en' ? saved : preferredBrowserLanguage())
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    setLanguage(next)
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
    } catch {
      // Manual selection still works when storage is unavailable.
    }
  }, [])

  const value = useMemo(() => ({ lang, setLang, t: dictionaries[lang] }), [lang, setLang])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
