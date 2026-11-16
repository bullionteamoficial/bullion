// BULLION production deployment sync test 2
import { redirect } from 'next/navigation'
import { DashboardAuthShell } from '@/components/dashboard-auth-shell'
import { LicenseRequired } from '@/components/license-required'
import { checkoutEnabled } from '@/lib/crypto/server'
import { tronCheckoutEnabled } from '@/lib/crypto/tron-server'
import { createClient } from '@/lib/supabase/server'
import { getMyContactPrefs } from '@/lib/supabase/contact-prefs'
import { getMyAccess, getMyDemoRecordingMode } from '@/lib/supabase/my-access'

export default async function Page({ searchParams }: { searchParams: Promise<{ request?: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login?next=/dashboard')
    return null
  }

  const authenticatedUser = user!
  const [access, { request }, adminResult] = await Promise.all([getMyAccess(), searchParams, supabase.rpc('is_admin')])
  const isAdmin = !adminResult.error && adminResult.data === true

  if (access?.access_state !== 'active') {
    const contactPrefs = await getMyContactPrefs()
    return <LicenseRequired email={authenticatedUser.email} access={access} notice={request} contactPrefs={contactPrefs} cryptoCheckoutEnabled={checkoutEnabled()} tronAvailable={tronCheckoutEnabled()} />
  }

  const recordingMode = await getMyDemoRecordingMode()

  return (
    <DashboardAuthShell
      userId={authenticatedUser.id}
      recordingUserId={recordingMode ? authenticatedUser.id : null}
      email={authenticatedUser.email ?? 'Bullion user'}
      isAdmin={isAdmin}
      access={{
        networks: access.networks,
        powers: access.powers,
        hit_target_usd: access.hit_target_usd,
        withdrawals_enabled: access.withdrawals_enabled,
        withdrawals_note: access.withdrawals_note,
        license_expires_at: access.license_expires_at,
        request_status: access.request_status,
        show_history: access.show_history,
        allow_export: access.allow_export,
        show_terminal: access.show_terminal,
      }}
      requestNotice={request}
      cryptoCheckoutEnabled={checkoutEnabled()}
      tronAvailable={tronCheckoutEnabled()}
    />
  )
}
