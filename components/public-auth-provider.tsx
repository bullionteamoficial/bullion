'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'

type PublicSession = { email: string | null; ready: boolean }
const PublicAuthContext = createContext<PublicSession>({ email: null, ready: false })

/**
 * The marketing pages are public. Their HTML must not wait on an authenticated
 * Supabase roundtrip: the client SDK already has the browser session.
 * Protected pages and all checkout APIs continue to verify on the server.
 */
export function PublicAuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<PublicSession>({ email: null, ready: false })

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession({ email: next?.user?.email ?? null, ready: true })
    })
    return () => subscription.unsubscribe()
  }, [])

  return <PublicAuthContext.Provider value={session}>{children}</PublicAuthContext.Provider>
}

export function usePublicAuth() {
  return useContext(PublicAuthContext)
}
