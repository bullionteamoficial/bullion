'use server'

import { redirect } from 'next/navigation'
import { NETWORK_OPTIONS, POWER_OPTIONS } from '@/lib/control-center-shared'
import { createClient } from '@/lib/supabase/server'
import { notifyTeamOfRequest } from '@/lib/outreach-server'

function failureCode(code: string | undefined) {
  if (code === '23505') return 'pending'
  if (code === '54000') return 'limit'
  if (code === '22023') return 'invalid'
  return 'unknown'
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
  const channel = formData.get('contact_channel') === 'whatsapp' ? 'WhatsApp' : 'Telegram'
  const message = ('Canal de contacto preferido: ' + channel + (cleanedMessage ? '\n' + cleanedMessage : '')).slice(0, 500)

  if (networks.length === 0) redirect('/dashboard?request=invalid')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/dashboard')

  const { error } = await supabase.rpc('request_plan_access', {
    p_networks: networks,
    p_powers: powers,
    p_message: message || null,
  })

  if (!error) await notifyTeamOfRequest(user.email ?? 'Sin correo', networks, powers, channel)
  redirect(`/dashboard?request=${error ? failureCode(error.code) : 'sent'}`)
}
