import { redirect } from 'next/navigation'
import { DashboardAuthShell } from '@/components/dashboard-auth-shell'
import { LicenseRequired } from '@/components/license-required'
import { createClient } from '@/lib/supabase/server'
import { getActiveLicense } from '@/lib/supabase/license'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/dashboard')

  const { license } = await getActiveLicense(supabase, user.id)
  if (!license) return <LicenseRequired />

  return <DashboardAuthShell email={user.email ?? 'Bullion user'} />
}
