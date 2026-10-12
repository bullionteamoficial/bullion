import type { SupabaseClient } from '@supabase/supabase-js'

export type LicenseAccess = {
  id: string
  user_id: string
  status: string
  starts_at: string
  expires_at: string | null
  created_at: string
  updated_at: string
}

export async function getActiveLicense(supabase: SupabaseClient, userId: string) {
  const now = new Date().toISOString()
  const { data, error } = await supabase
    .from('licenses')
    .select('id, user_id, status, starts_at, expires_at, created_at, updated_at')
    .eq('user_id', userId)
    .eq('status', 'active')
    .lte('starts_at', now)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    return { license: null, error }
  }

  return { license: data as LicenseAccess | null, error: null }
}
