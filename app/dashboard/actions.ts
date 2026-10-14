'use server'

import { redirect } from 'next/navigation'
import { NETWORK_OPTIONS, POWER_OPTIONS } from '@/lib/control-center-shared'
import { createClient } from '@/lib/supabase/server'

function failureCode(code: string | undefined) {
  if (code === '23505') return 'pending'
  if (code === '54000') return 'limit'
  if (code === '22023') return 'invalid'
  return 'unknown'
}

export async function requestAccessAction(formData: FormData) {
  const networks = formData
    .getAll('networks')
    .map(String)
    .filter((n): n is (typeof NETWORK_OPTIONS)[number] => (NETWORK_OPTIONS as readonly string[]).includes(n))
  const powers = formData
    .getAll('powers')
    .map(Number)
    .filter((p): p is (typeof POWER_OPTIONS)[number] => (POWER_OPTIONS as readonly number[]).includes(p))
  const message = String(formData.get('message') ?? '').trim().slice(0, 500)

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

  redirect(`/dashboard?request=${error ? failureCode(error.code) : 'sent'}`)
}
