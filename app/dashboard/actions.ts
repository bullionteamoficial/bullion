'use server'

import { redirect } from 'next/navigation'
import { NETWORK_OPTIONS, POWER_OPTIONS } from '@/lib/control-center-shared'
import { commercialSnapshot, normalizeTelegramHandle, sanitizeUtm, type ContactChannel } from '@/lib/commercial'
import { toE164 } from '@/lib/contact'
import { createClient } from '@/lib/supabase/server'
import { notifyTeamOfRequest } from '@/lib/outreach-server'
import { sendRequestSalesEmail } from '@/lib/request-sales-mail'

function failureCode(error: { code?: string; message?: string }) {
  const message = error.message ?? ''
  if (error.code === '23505') return 'pending'
  if (error.code === '54000') return 'limit'
  if (message.includes('telegram')) return 'telegram'
  if (message.includes('contact')) return 'contact'
  if (error.code === '22023') return 'invalid'
  return 'unknown'
}

type PhoneInput = { e164: string | null; consent: boolean; invalid: boolean }

/** Reads the optional WhatsApp fields. A number is only kept with explicit consent. */
function readWhatsApp(formData: FormData): PhoneInput {
  const rawNumber = String(formData.get('whatsapp_number') ?? '').trim()
  const consent = formData.get('whatsapp_consent') === 'on'
  if (!rawNumber) return { e164: null, consent: false, invalid: false }
  const e164 = toE164(String(formData.get('whatsapp_country') ?? ''), rawNumber)
  if (!e164 || !consent) return { e164: null, consent: false, invalid: true }
  return { e164, consent: true, invalid: false }
}

function readChannel(formData: FormData): ContactChannel {
  const value = formData.get('contact_channel')
  return value === 'telegram' || value === 'whatsapp' ? value : 'email'
}

export async function requestAccessAction(formData: FormData) {
  // Bound request payload size before processing; the database RPC validates it independently.
  if (formData.getAll('networks').length > NETWORK_OPTIONS.length ||
      formData.getAll('powers').length > POWER_OPTIONS.length ||
      String(formData.get('message') ?? '').length > 500) {
    redirect('/dashboard?request=invalid')
  }
  const networks = [...new Set(formData
    .getAll('networks')
    .map(String)
    .filter(n => (NETWORK_OPTIONS as readonly string[]).includes(n)))]
  const powers = [...new Set(formData
    .getAll('powers')
    .map(Number)
    .filter(p => (POWER_OPTIONS as readonly number[]).includes(p)))]
  const rawMessage = formData.get('message')
  if (rawMessage !== null && typeof rawMessage !== 'string') redirect('/dashboard?request=invalid')
  // Normalize control characters, not HTML: React escapes text on rendering.
  const message = (rawMessage ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, 500)
  if (networks.length === 0) redirect('/dashboard?request=invalid')

  const channel = readChannel(formData)
  const whatsapp = readWhatsApp(formData)
  if (whatsapp.invalid || (channel === 'whatsapp' && !whatsapp.e164)) redirect('/dashboard?request=phone')
  const telegram = channel === 'telegram' ? normalizeTelegramHandle(String(formData.get('telegram_handle') ?? '')) : null
  if (channel === 'telegram' && !telegram) redirect('/dashboard?request=telegram')

  // Prices come from the server-side pricing module; nothing numeric is trusted from the browser.
  const snapshot = commercialSnapshot(networks, powers, formData.get('welcome') === 'on')
  const utm = sanitizeUtm({
    utm_source: formData.get('utm_source'),
    utm_medium: formData.get('utm_medium'),
    utm_campaign: formData.get('utm_campaign'),
    utm_content: formData.get('utm_content'),
  })

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/dashboard')
  if (channel === 'email' && !user.email) redirect('/dashboard?request=contact')

  const { data, error } = await supabase.rpc('request_plan_access_commercial', {
    p_networks: networks,
    p_powers: powers,
    p_message: message || null,
    p_license_type: snapshot.licenseType,
    p_welcome: snapshot.welcome,
    p_initial_price: snapshot.initialPrice,
    p_renewal_price: snapshot.renewalPrice,
    p_price_pending: snapshot.pricePending,
    p_pricing_version: snapshot.pricingVersion,
    p_contact_channel: channel,
    p_whatsapp_e164: whatsapp.e164,
    p_telegram: telegram,
    p_utm_source: utm.utm_source ?? null,
    p_utm_medium: utm.utm_medium ?? null,
    p_utm_campaign: utm.utm_campaign ?? null,
    p_utm_content: utm.utm_content ?? null,
  })
  if (error || !data) redirect(`/dashboard?request=${error ? failureCode(error) : 'unknown'}`)

  const saved = data as { id: string }
  const status = await notifyTeamOfRequest({
    requestId: saved.id,
    email: user.email ?? 'Sin correo',
    networks,
    powers,
    licenseType: snapshot.licenseType,
    welcome: snapshot.welcome,
    initialPrice: snapshot.initialPrice,
    renewalPrice: snapshot.renewalPrice,
    pricePending: snapshot.pricePending,
    channel,
    contact: channel === 'telegram' ? telegram : channel === 'whatsapp' ? whatsapp.e164 : user.email ?? null,
    campaign: utm.utm_campaign ?? null,
  })
  // Transactional request receipt, enabled only after controlled provider testing.
  // A failure here must never roll back an already-saved commercial request.
  if (user.email) {
    await sendRequestSalesEmail(saved.id, 'initial')
  }
  // The request is already saved; the stored status lets the admin see when the alert did not go out.
  await supabase.rpc('record_request_notification', { p_request_id: saved.id, p_status: status })
  redirect(`/dashboard?request=sent&welcome=${snapshot.welcome ? '1' : '0'}`)
}

export async function saveContactPrefsAction(formData: FormData) {
  const whatsapp = readWhatsApp(formData)
  if (!whatsapp.e164) redirect('/dashboard?request=phone')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/dashboard')
  const { error } = await supabase.rpc('set_my_contact_prefs', { p_whatsapp: whatsapp.e164, p_consent: true })
  redirect('/dashboard?request=' + (error ? 'unknown' : 'whatsapp_saved'))
}

export async function removeContactPrefsAction() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/dashboard')
  const { error } = await supabase.rpc('set_my_contact_prefs', { p_whatsapp: null, p_consent: false })
  redirect('/dashboard?request=' + (error ? 'unknown' : 'whatsapp_removed'))
}
