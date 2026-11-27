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

  // Require AAL2 for every admin page and server action, including accounts
  // without an enrolled factor. The standalone setup/challenge page remains
  // outside /admin to permit enrollment without a redirect loop.
  const { data: assurance, error: assuranceError } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (assuranceError || !assurance) {
    redirect('/security/admin-mfa')
  }
  if (assurance.currentLevel !== 'aal2') {
    redirect('/security/admin-mfa')
  }

  return user
}
