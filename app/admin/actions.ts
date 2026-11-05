'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { NETWORK_OPTIONS, POWER_OPTIONS, UUID_PATTERN } from '@/lib/control-center-shared'
import { requireAdmin } from '@/lib/supabase/admin'
import { authorizedFirstMonth, checkAmount, parseAmount } from '@/lib/commercial'
import { createClient } from '@/lib/supabase/server'

type RpcError = { code?: string; message?: string }

function errorKey(error: RpcError): string {
  const message = error.message ?? ''
  if (error.code === '42501') return 'forbidden'
  if (error.code === '23505') return 'conflict'
  if (error.code === 'P0002') return 'missing'
  if (message.includes('already reviewed')) return 'reviewed'
  if (message.includes('future')) return 'past_date'
  if (error.code === '22023') return 'invalid'
  return 'unknown'
}

function finish(path: string, outcome: { ok: string } | { error: string }): never {
  revalidatePath('/admin', 'layout')
  const params = new URLSearchParams()
  if ('ok' in outcome) params.set('ok', outcome.ok)
  else params.set('error', outcome.error)
  redirect(`${path}?${params.toString()}`)
}

function uuid(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' && UUID_PATTERN.test(value) ? value : null
}

function integer(formData: FormData, key: string, min: number, max: number) {
  const value = Number(formData.get(key))
  return Number.isInteger(value) && value >= min && value <= max ? value : null
}

function text(formData: FormData, key: string, max: number) {
  const value = formData.get(key)
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null
}

function listOf<T extends string | number>(formData: FormData, key: string, allowed: readonly T[]) {
  return formData
    .getAll(key)
    .map((value) => (typeof value === 'string' && typeof allowed[0] === 'number' ? Number(value) : value))
    .filter((value): value is T => (allowed as readonly unknown[]).includes(value))
}

function clientPath(userId: string) {
  return `/admin/clients/${userId}`
}

export async function activateLicenseAction(formData: FormData) {
  await requireAdmin()
  const userId = uuid(formData, 'userId')
  const days = integer(formData, 'days', 1, 3650)
  if (!userId) redirect('/admin/clients')
  if (!days) finish(clientPath(userId), { error: 'invalid' })
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_activate_license', { p_user_id: userId, p_duration_days: days })
  finish(clientPath(userId), error ? { error: errorKey(error) } : { ok: 'license_activated' })
}

export async function renewLicenseAction(formData: FormData) {
  await requireAdmin()
  const userId = uuid(formData, 'userId')
  const licenseId = uuid(formData, 'licenseId')
  const days = integer(formData, 'days', 1, 3650)
  if (!userId) redirect('/admin/clients')
  if (!licenseId || !days) finish(clientPath(userId), { error: 'invalid' })
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_renew_license', { p_license_id: licenseId, p_duration_days: days })
  finish(clientPath(userId), error ? { error: errorKey(error) } : { ok: 'license_renewed' })
}

export async function revokeLicenseAction(formData: FormData) {
  await requireAdmin()
  const userId = uuid(formData, 'userId')
  const licenseId = uuid(formData, 'licenseId')
  if (!userId) redirect('/admin/clients')
  if (!licenseId) finish(clientPath(userId), { error: 'invalid' })
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_revoke_license', { p_license_id: licenseId })
  finish(clientPath(userId), error ? { error: errorKey(error) } : { ok: 'license_revoked' })
}

export async function saveNetworksAction(formData: FormData) {
  await requireAdmin()
  const userId = uuid(formData, 'userId')
  if (!userId) redirect('/admin/clients')
  const networks = listOf(formData, 'networks', NETWORK_OPTIONS)
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_set_client_networks', { p_user_id: userId, p_networks: networks })
  finish(clientPath(userId), error ? { error: errorKey(error) } : { ok: 'networks_saved' })
}

export async function savePowersAction(formData: FormData) {
  await requireAdmin()
  const userId = uuid(formData, 'userId')
  if (!userId) redirect('/admin/clients')
  const powers = listOf(formData, 'powers', POWER_OPTIONS)
  const rawDate = formData.get('expiresOn')
  let expiresAt: string | null = null
  if (typeof rawDate === 'string' && rawDate.length > 0) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate) || Number.isNaN(Date.parse(rawDate))) {
      finish(clientPath(userId), { error: 'invalid' })
    }
    expiresAt = `${rawDate}T23:59:59Z`
  }
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_set_client_powers', {
    p_user_id: userId,
    p_powers: powers,
    p_expires_at: powers.length > 0 ? expiresAt : null,
  })
  finish(clientPath(userId), error ? { error: errorKey(error) } : { ok: 'powers_saved' })
}

export async function saveDashboardAction(formData: FormData) {
  await requireAdmin()
  const userId = uuid(formData, 'userId')
  if (!userId) redirect('/admin/clients')
  const target = Number(formData.get('hitTarget'))
  const windowMinutes = integer(formData, 'hitWindow', 1, 525600)
  if (!Number.isFinite(target) || target <= 0 || target > 10_000_000 || !windowMinutes) {
    finish(clientPath(userId), { error: 'invalid' })
  }
  const note = formData.get('withdrawalsNote')
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_set_client_dashboard', {
    p_user_id: userId,
    p_hit_target_usd: target,
    p_hit_window_minutes: windowMinutes,
    p_withdrawals_enabled: formData.get('withdrawalsEnabled') === 'on',
    p_withdrawals_note: typeof note === 'string' ? note.slice(0, 300) : null,
    p_show_history: formData.get('showHistory') === 'on',
    p_allow_export: formData.get('allowExport') === 'on',
    p_show_terminal: formData.get('showTerminal') === 'on',
  })
  finish(clientPath(userId), error ? { error: errorKey(error) } : { ok: 'dashboard_saved' })
}

export async function setDemoRecordingModeAction(formData: FormData) {
  await requireAdmin()
  const userId = uuid(formData, 'userId')
  if (!userId) redirect('/admin/clients')
  const enabled = formData.get('enabled')
  if (enabled !== 'true' && enabled !== 'false') finish(clientPath(userId), { error: 'invalid' })
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_set_demo_recording_mode', {
    p_user_id: userId,
    p_enabled: enabled === 'true',
  })
  finish(
    clientPath(userId),
    error ? { error: errorKey(error) } : { ok: enabled === 'true' ? 'demo_recording_enabled' : 'demo_recording_disabled' },
  )
}

export async function reviewRequestAction(formData: FormData) {
  await requireAdmin()
  const requestId = uuid(formData, 'requestId')
  const decision = formData.get('decision')
  const returnTo = formData.get('returnTo') === 'client' ? 'client' : 'list'
  const userId = uuid(formData, 'userId')
  const back = returnTo === 'client' && userId ? clientPath(userId) : '/admin/requests'
  if (!requestId || (decision !== 'approve' && decision !== 'reject')) finish(back, { error: 'invalid' })

  const approve = decision === 'approve'
  const days = integer(formData, 'days', 1, 3650) ?? 30
  const applyRequested = approve && formData.get('applyRequested') === 'on'
  const activate = approve && formData.get('activate') === 'on'
  const needsPayment = applyRequested || activate
  if (needsPayment && formData.get('paymentConfirmed') !== 'on') finish(back, { error: 'payment_unconfirmed' })

  const supabase = await createClient()
  let paymentAmount: number | null = null
  let welcomeApplied = false
  if (needsPayment) {
    // The stored request, not the browser, decides what may be charged.
    const { data: stored, error: loadError } = await supabase.rpc('admin_get_request', { p_request_id: requestId })
    const request = Array.isArray(stored) ? stored[0] : stored
    if (loadError || !request) finish(back, { error: loadError ? errorKey(loadError) : 'missing' })
    const authorized = authorizedFirstMonth(
      request.requested_networks as string[],
      request.requested_powers as number[],
      request.welcome_status === 'approved',
    )
    const checked = checkAmount(authorized, parseAmount(formData.get('paymentAmount')))
    if (!checked.ok) finish(back, { error: checked.reason })
    paymentAmount = checked.amount
    welcomeApplied = authorized.welcomeApplied
  }

  const { error } = await supabase.rpc('admin_review_request_commercial', {
    p_request_id: requestId,
    p_decision: decision,
    p_note: text(formData, 'note', 500),
    p_apply_requested: applyRequested,
    p_activate: activate,
    p_duration_days: days,
    p_payment_amount: paymentAmount,
    p_welcome_applied: welcomeApplied,
  })
  finish(back, error ? { error: errorKey(error) } : { ok: approve ? 'request_approved' : 'request_rejected' })
}

export async function setWelcomeEligibilityAction(formData: FormData) {
  await requireAdmin()
  const requestId = uuid(formData, 'requestId')
  const decision = formData.get('welcomeDecision')
  const userId = uuid(formData, 'userId')
  const back = formData.get('returnTo') === 'client' && userId ? clientPath(userId) : '/admin/requests'
  if (!requestId || (decision !== 'approve' && decision !== 'deny')) finish(back, { error: 'invalid' })
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_set_welcome_eligibility', {
    p_request_id: requestId,
    p_decision: decision,
    p_note: text(formData, 'note', 300),
  })
  finish(back, error ? { error: errorKey(error) } : { ok: decision === 'approve' ? 'welcome_approved' : 'welcome_denied' })
}
