import 'server-only'

import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ENVIRONMENT_PENDING_PATH, isMissingSchemaError } from '@/lib/supabase/schema-status'

export async function requireAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login?next=/admin')
  }

  const { data: isAdmin, error: roleError } = await supabase.rpc('is_admin')

  if (isMissingSchemaError(roleError)) {
    redirect(ENVIRONMENT_PENDING_PATH)
  }

  if (roleError || isAdmin !== true) {
    notFound()
  }

  // When the admin has completed MFA enrollment, require an AAL2 session for
  // every admin page and server action. The standalone setup/challenge page is
  // outside /admin to prevent a redirect loop.
  const { data: assurance, error: assuranceError } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (assuranceError || !assurance) {
    redirect('/security/admin-mfa')
  }
  if (assurance.nextLevel === 'aal2' && assurance.currentLevel !== 'aal2') {
    redirect('/security/admin-mfa')
  }

  return user
}
