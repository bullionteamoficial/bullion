'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect } from 'react'
import { Dashboard, type DashboardAccess } from '@/components/dashboard'
import { createClient } from '@/lib/supabase/client'

const REFRESH_INTERVAL_MS = 60_000

interface DashboardAuthShellProps {
  email: string
  isAdmin?: boolean
  access: DashboardAccess
  requestNotice?: string
}

export function DashboardAuthShell({ email, isAdmin = false, access, requestNotice }: DashboardAuthShellProps) {
  const router = useRouter()

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') router.refresh()
    }
    const timer = window.setInterval(refresh, REFRESH_INTERVAL_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [router])

  async function logout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.replace('/login')
    router.refresh()
  }

  return (
    <>
      {isAdmin ? (
        <div className="dashboard-shell mx-auto w-full max-w-[1400px] px-3 pt-3 sm:px-6">
          <Link href="/admin" className="inline-flex items-center rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-foreground hover:border-gold/60 hover:text-gold">
            Panel Administrador →
          </Link>
        </div>
      ) : null}
      <Dashboard
      username={email}
      access={access}
      requestNotice={requestNotice}
      onLogout={logout}
      onClearData={() => undefined}
    />
    </>
  )
}
