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

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center text-4xl font-bold text-foreground">
      BULLION DEPLOYMENT TEST 7C8E746
    </div>
  )

  const authenticatedUser = user!
  const { license } = await getActiveLicense(supabase, authenticatedUser.id)
  if (!license) return <LicenseRequired />

  return <DashboardAuthShell email={authenticatedUser.email ?? 'Bullion user'} />
}
