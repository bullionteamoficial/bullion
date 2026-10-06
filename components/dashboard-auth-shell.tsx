'use client'

import { useRouter } from 'next/navigation'
import { Dashboard } from '@/components/dashboard'
import { createClient } from '@/lib/supabase/client'

export function DashboardAuthShell({ email }: { email: string }) {
  const router = useRouter()
  async function logout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.replace('/login')
    router.refresh()
  }
  return <Dashboard username={email} onLogout={logout} onClearData={() => undefined} />
}
