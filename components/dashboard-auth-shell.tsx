'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Dashboard, type DashboardAccess } from '@/components/dashboard'
import { createClient } from '@/lib/supabase/client'

const REFRESH_INTERVAL_MS = 60_000

interface DashboardAuthShellProps {
  userId: string
  email: string
  isAdmin?: boolean
  access: DashboardAccess
  requestNotice?: string
  recordingUserId?: string | null
  cryptoCheckoutEnabled?: boolean
  tronAvailable?: boolean
}

export function DashboardAuthShell({
  userId,
  email,
  isAdmin = false,
  access,
  requestNotice,
  recordingUserId = null,
  cryptoCheckoutEnabled = false,
  tronAvailable = false,
}: DashboardAuthShellProps) {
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
    <Dashboard
      key={recordingUserId ?? userId}
      userId={userId}
      recordingUserId={recordingUserId}
      username={email}
      isAdmin={isAdmin}
      access={access}
      requestNotice={requestNotice}
      cryptoCheckoutEnabled={cryptoCheckoutEnabled}
      tronAvailable={tronAvailable}
      onLogout={logout}
      onClearData={() => undefined}
    />
  )
}
