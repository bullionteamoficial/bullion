import { redirect } from 'next/navigation'
import { DashboardAuthShell } from '@/components/dashboard-auth-shell'
import { createClient } from '@/lib/supabase/server'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/dashboard')
  return <DashboardAuthShell email={user.email ?? 'Bullion user'} />
}
