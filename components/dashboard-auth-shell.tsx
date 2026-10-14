'use client'

import { useRouter } from 'next/navigation'
import { Dashboard, type DashboardAccess } from '@/components/dashboard'
import { createClient } from '@/lib/supabase/client'

export function DashboardAuthShell({ email, access }: { email: string; access: DashboardAccess }) {
  const router = useRouter()
  async function logout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.replace('/login')
    router.refresh()
  }
  return <Dashboard username={email} access={access} onLogout={logout} onClearData={() => undefined} />
}
