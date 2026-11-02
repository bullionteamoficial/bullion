'use server'

import { redirect } from 'next/navigation'
import { NETWORK_OPTIONS, POWER_OPTIONS } from '@/lib/control-center-shared'
import { toE164 } from '@/lib/contact'
import { createClient } from '@/lib/supabase/server'
import { notifyTeamOfRequest } from '@/lib/outreach-server'

function failureCode(code: string | undefined) {
  if (code === '23505') return 'pending'
  if (code === '54000') return 'limit'
  if (code === '22023') return 'invalid'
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

export async function requestAccessAction(formData: FormData) {
  // Bound request payload size before processing; DB RPC independently validates it.
  if (formData.getAll('networks').length > NETWORK_OPTIONS.length ||
      formData.getAll('powers').length > POWER_OPTIONS.length ||
      String(formData.get('message') ?? '').length > 500) {
    redirect('/dashboard?request=invalid')
  }
  const networks = formData
    .getAll('networks')
    .map(String)
    .filter((n): n is (typeof NETWORK_OPTIONS)[number] => (NETWORK_OPTIONS as readonly string[]).includes(n))
  const powers = formData
    .getAll('powers')
    .map(Number)
    .filter((p): p is (typeof POWER_OPTIONS)[number] => (POWER_OPTIONS as readonly number[]).includes(p))
  const rawMessage = formData.get('message')
  if (rawMessage !== null && typeof rawMessage !== 'string') redirect('/dashboard?request=invalid')
  // Normalize control characters, not HTML: React escapes text on rendering.
  const cleanedMessage = (rawMessage ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim()
  const rawChannel = formData.get('contact_channel')
  if (rawChannel !== null && !['email', 'whatsapp', 'telegram'].includes(String(rawChannel))) redirect('/dashboard?request=invalid')
  const channel = rawChannel === 'telegram' ? 'Telegram' : rawChannel === 'whatsapp' ? 'WhatsApp' : 'Email'
  const telegram = String(formData.get('telegram_username') ?? '').trim().replace(/^@/, '')
  if (channel === 'Telegram' && !/^[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(telegram)) redirect('/dashboard?request=contact')

  if (networks.length === 0) redirect('/dashboard?request=invalid')
  const whatsapp = readWhatsApp(formData)
  if (whatsapp.invalid || (channel === 'WhatsApp' && !whatsapp.e164)) redirect('/dashboard?request=phone')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/dashboard')
  if (channel === 'Email' && !user.email) redirect('/dashboard?request=contact')
  const contact = channel === 'Telegram' ? '@' + telegram : channel === 'WhatsApp' ? whatsapp.e164! : user.email!
  const message = ('Canal de contacto preferido: ' + channel + '\nContacto: ' + contact + (cleanedMessage ? '\n' + cleanedMessage : '')).slice(0, 500)

  const { error } = await supabase.rpc('request_plan_access', {
    p_networks: networks,
    p_powers: powers,
    p_message: message || null,
  })

  if (!error) {
    if (whatsapp.e164) {
      // Best effort: the request itself is already saved and must not fail because of the phone.
      await supabase.rpc('set_my_contact_prefs', { p_whatsapp: whatsapp.e164, p_consent: true })
    }
    await notifyTeamOfRequest(user.email ?? 'Sin correo', networks, powers, channel, whatsapp.e164 ? 'WhatsApp autorizado' : null)
  }
  redirect(`/dashboard?request=${error ? failureCode(error.code) : 'sent'}`)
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
