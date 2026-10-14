import 'server-only'

import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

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

  if (roleError || isAdmin !== true) {
    notFound()
  }

  return user
}
