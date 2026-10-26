import 'server-only'
import { createClient } from '@/lib/supabase/server'

export type LeadContact = {
  user_id: string
  whatsapp_e164: string | null
  whatsapp_consent: boolean
  last_contact_channel: 'whatsapp' | 'telegram' | 'email' | 'phone' | null
}

/** Admin-only RPC enforces require_admin_uid() in Postgres. */
export async function getLeadContacts(userIds: string[]) {
  if (!userIds.length) return { available: true, rows: new Map<string, LeadContact>() }
  const client = await createClient()
  const { data, error } = await client.rpc('admin_get_lead_contacts', { p_user_ids: userIds })
  return {
    available: !error,
    rows: new Map(((data ?? []) as LeadContact[]).map(row => [row.user_id, row])),
  }
}
