// BULLION production deployment sync test 2
import { redirect } from 'next/navigation'
import { DashboardAuthShell } from '@/components/dashboard-auth-shell'
import { LicenseRequired } from '@/components/license-required'
import { createClient } from '@/lib/supabase/server'
import { getActiveLicense } from '@/lib/supabase/license'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login?next=/dashboard')
    return null
  }

  const authenticatedUser = user!
  const { license } = await getActiveLicense(supabase, authenticatedUser.id)
  if (!license) return <LicenseRequired email={authenticatedUser.email} />

  return <DashboardAuthShell email={authenticatedUser.email ?? 'Bullion user'} />
}
