'use client'

import { Hexagon } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import { Dashboard } from '@/components/dashboard'
import { DemoAuth } from '@/components/demo-auth'
import { clearSessionUser, loadSessionUser, saveSessionUser } from '@/lib/storage'

type Session = { phase: 'boot' } | { phase: 'auth' } | { phase: 'app'; username: string }

const DEMO_STORAGE_KEYS_PREFIX = 'bullion'

function clearLocalDemoData() {
  try {
    const keys: string[] = []
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i)
      if (key?.toLowerCase().startsWith(DEMO_STORAGE_KEYS_PREFIX)) keys.push(key)
    }
    keys.forEach((key) => window.localStorage.removeItem(key))
  } catch {
    // Sin acceso a localStorage no hay nada que borrar.
  }
}

export function DemoApp() {
  const [session, setSession] = useState<Session>({ phase: 'boot' })

  useEffect(() => {
    const stored = loadSessionUser()
    setSession(stored ? { phase: 'app', username: stored } : { phase: 'auth' })
  }, [])

  const handleEnter = useCallback((username: string) => {
    saveSessionUser(username)
    setSession({ phase: 'app', username })
  }, [])

  const handleLogout = useCallback(() => {
    clearSessionUser()
    setSession({ phase: 'auth' })
  }, [])

  const handleClearData = useCallback(() => {
    clearSessionUser()
    clearLocalDemoData()
    window.location.reload()
  }, [])

  if (session.phase === 'boot') {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <Hexagon className="size-10 text-neon-cyan" aria-hidden="true" />
        <p className="text-xs uppercase tracking-[0.3em] text-dim">Initializing</p>
        <div className="h-0.5 w-40 overflow-hidden rounded bg-white/10">
          <div className="animate-boot h-full w-full origin-left bg-neon-cyan" />
        </div>
      </main>
    )
  }

  if (session.phase === 'auth') return <DemoAuth onEnter={handleEnter} />

  return (
    <Dashboard
      userId={`demo.${session.username}`}
      username={session.username}
      onLogout={handleLogout}
      onClearData={handleClearData}
    />
  )
}
