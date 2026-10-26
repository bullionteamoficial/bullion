import 'server-only'
import { createClient } from '@/lib/supabase/server'

export type ContactPrefs = {
  whatsapp_e164: string | null
  whatsapp_consent: boolean
  latest_request_id: string | null
}

/** Fails safe to null when the migration is not applied yet. */
export async function getMyContactPrefs(): Promise<ContactPrefs | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_my_contact_prefs')
  if (error || !Array.isArray(data) || data.length === 0) return null
  return data[0] as ContactPrefs
}
