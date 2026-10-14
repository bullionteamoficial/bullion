import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { AccessState } from '@/lib/control-center-shared'

export type MyAccess = {
  access_state: AccessState
  request_status: 'pending' | 'approved' | 'rejected' | null
  request_created_at: string | null
  request_reviewed_at: string | null
  request_admin_note: string | null
  request_networks: string[]
  request_powers: number[]
  license_expires_at: string | null
  networks: string[]
  powers: number[]
  powers_expires_at: string | null
  hit_target_usd: number
  hit_window_minutes: number
  withdrawals_enabled: boolean
  withdrawals_note: string | null
  show_history: boolean
  allow_export: boolean
  show_terminal: boolean
}

export async function getMyAccess(): Promise<MyAccess | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_my_access')
  if (error || !Array.isArray(data) || data.length === 0) return null
  const row = data[0] as MyAccess
  return { ...row, hit_target_usd: Number(row.hit_target_usd) }
}
