import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { AccessState } from '@/lib/control-center-shared'

async function call<T>(name: string, args: Record<string, unknown> = {}): Promise<T[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw new Error(`Unable to load ${name}`)
  return (data ?? []) as T[]
}

export type ControlMetrics = {
  pending_requests: number
  expiring_7d: number
  expiring_30d: number
  clients_without_license: number
}

export type ClientSummary = {
  user_id: string
  access_state: AccessState
  networks: string[]
  powers: number[]
  request_status: 'pending' | 'approved' | 'rejected' | null
}

export type ClientDetail = {
  user_id: string
  email: string | null
  registered_at: string
  last_sign_in_at: string | null
  role: string
  access_state: AccessState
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
  has_entitlements: boolean
  entitlements_updated_at: string | null
}

export type LicenseRow = {
  id: string
  user_id: string
  status: string
  plan: string | null
  starts_at: string
  expires_at: string | null
  created_at: string
}

export type AccessRequest = {
  id: string
  user_id: string
  requested_networks: string[]
  requested_powers: number[]
  message: string | null
  status: 'pending' | 'approved' | 'rejected'
  admin_note: string | null
  reviewed_at: string | null
  created_at: string
}

export type CommercialFields = {
  license_type: 'network' | 'multi_chain'
  welcome_requested: boolean
  welcome_status: 'none' | 'pending' | 'approved' | 'denied'
  previous_welcome: boolean
  initial_price_usd: number | null
  renewal_price_usd: number | null
  price_pending: boolean
  pricing_version: string | null
  contact_channel: 'whatsapp' | 'telegram' | 'email' | null
  contact_valid: boolean
  telegram_handle: string | null
  whatsapp_e164: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  payment_status: string | null
  payment_confirmed_at: string | null
  authorized_initial_usd: number | null
  license_starts_at: string | null
  license_expires_at: string | null
  notification_status: 'pending' | 'sent' | 'skipped' | 'failed' | null
}

export type RequestListItem = Omit<AccessRequest, 'user_id'> &
  CommercialFields & {
    user_id: string
    email: string | null
    access_state: AccessState
    total_filtered: number
  }

export type HistoryItem = {
  occurred_at: string
  source: 'license' | 'config'
  action: string
  client_user_id: string
  client_email: string | null
  actor_email: string | null
  details: Record<string, unknown>
}

export type ExpirationItem = {
  user_id: string
  email: string | null
  license_id: string
  expires_at: string
  days_left: number
  scope: 'upcoming' | 'lapsed'
}

export const REQUESTS_PAGE_SIZE = 20

export async function getControlMetrics() {
  const [row] = await call<ControlMetrics>('admin_control_metrics')
  return {
    pendingRequests: Number(row?.pending_requests ?? 0),
    expiring7d: Number(row?.expiring_7d ?? 0),
    expiring30d: Number(row?.expiring_30d ?? 0),
    clientsWithoutLicense: Number(row?.clients_without_license ?? 0),
  }
}

export async function getClientSummaries(userIds: string[]) {
  if (userIds.length === 0) return new Map<string, ClientSummary>()
  const rows = await call<ClientSummary>('admin_client_summary', { p_user_ids: userIds })
  return new Map(rows.map((row) => [row.user_id, row]))
}

/** Falla de forma segura: si el RPC no existe todavía o falla, el modo se considera desactivado. */
export async function getDemoRecordingMode(userId: string): Promise<boolean> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('admin_get_demo_recording_mode', { p_user_id: userId })
  return !error && data === true
}

export async function getClientDetail(userId: string) {
  const [row] = await call<ClientDetail>('admin_get_client', { p_user_id: userId })
  if (!row) return null
  return { ...row, hit_target_usd: Number(row.hit_target_usd) }
}

export function getClientLicenses(userId: string) {
  return call<LicenseRow>('admin_client_licenses', { p_user_id: userId })
}

export function getClientRequests(userId: string) {
  return call<AccessRequest>('admin_client_requests', { p_user_id: userId })
}

export function getHistory(userId: string | null, limit = 50) {
  return call<HistoryItem>('admin_client_history', { p_user_id: userId, p_limit: limit })
}

export function getExpirations(scope: 'upcoming' | 'lapsed', days = 30) {
  return call<ExpirationItem>('admin_upcoming_expirations', { p_scope: scope, p_days: days })
}

export async function getRequests(status: string, page: number) {
  const rows = await call<RequestListItem>('admin_list_commercial_requests', {
    p_filter: status,
    p_page: page,
    p_page_size: REQUESTS_PAGE_SIZE,
  })
  const total = Number(rows[0]?.total_filtered ?? 0)
  return { rows, total, hasNextPage: total > page * REQUESTS_PAGE_SIZE }
}
