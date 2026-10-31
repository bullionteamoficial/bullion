import 'server-only'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ENVIRONMENT_PENDING_PATH, isMissingSchemaError } from '@/lib/supabase/schema-status'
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

/** Solo lee el flag del usuario autenticado. Falla de forma segura a `false`. */
export async function getMyDemoRecordingMode(): Promise<boolean> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_my_demo_recording_mode')
  return !error && data === true
}

/** Devuelve cero si la migración aún no existe, falla o el modo DEMO está desactivado. */
export async function getMyDemoRecordingInitialValue(): Promise<number> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_my_demo_recording_initial_value')
  const value = Number(data)
  return error || !Number.isFinite(value) || value < 0 ? 0 : value
}

export async function getMyAccess(): Promise<MyAccess | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_my_access')
  if (isMissingSchemaError(error)) redirect(ENVIRONMENT_PENDING_PATH)
  if (error || !Array.isArray(data) || data.length === 0) return null
  const row = data[0] as MyAccess
  return { ...row, hit_target_usd: Number(row.hit_target_usd) }
}
