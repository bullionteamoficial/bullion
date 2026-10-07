import type { SupabaseClient } from '@supabase/supabase-js'

export type LicenseAccess = {
  id: string
  plan: string
  status: string
  starts_at: string
  expires_at: string | null
}

export async function getActiveLicense(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from('licenses')
    .select('id, plan, status, starts_at, expires_at')
    .eq('user_id', userId)
    .eq('status', 'active')
    .lte('starts_at', new Date().toISOString())
    .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    return { license: null, error }
  }

  return { license: data as LicenseAccess | null, error: null }
}
