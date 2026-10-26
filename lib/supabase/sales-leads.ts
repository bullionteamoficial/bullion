import 'server-only'
import { createClient } from '@/lib/supabase/server'

export type SalesLead = {
  user_id: string
  stage: 'nuevo' | 'contactado' | 'interesado' | 'cerrado' | 'descartado'
  note: string
  follow_up_on: string | null
  last_contact_at: string | null
  updated_at: string
}

/** Missing migrations are reported to the admin without crashing the rest of the dashboard. */
export async function getSalesLeads(userIds: string[]) {
  if (!userIds.length) return { rows: new Map<string, SalesLead>(), available: true }
  const client = await createClient()
  const { data, error } = await client.rpc('admin_get_sales_leads', { p_user_ids: userIds })
  return {
    rows: new Map(((data ?? []) as SalesLead[]).map(row => [row.user_id, row])),
    available: !error,
  }
}
