'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { sendBullionEmail } from '@/lib/outreach-server'
import { renderBullionEmail } from '@/lib/bullion-email-template'

function resultUrl(form: FormData, key: 'ok' | 'error', value: string) {
  const returnTo = String(form.get('return_to') ?? '')
  const fallbackPage = Number(form.get('page'))
  const safePage = Number.isInteger(fallbackPage) && fallbackPage > 0 && fallbackPage < 100000 ? fallbackPage : 1
  const base = returnTo.startsWith('/admin/oportunidades?') && !returnTo.includes('://') && !returnTo.includes('\\')
    ? returnTo
    : `/admin/oportunidades?page=${safePage}`
  const url = new URL(base, 'https://bullion.local')
  url.searchParams.delete('ok')
  url.searchParams.delete('error')
  url.searchParams.set(key, value)
  return `${url.pathname}${url.search}`
}

export async function saveLeadAction(form: FormData) {
  await requireAdmin()
  const userId = String(form.get('user_id') ?? '')
  const stage = String(form.get('stage') ?? '')
  const note = String(form.get('note') ?? '')
  const followUp = String(form.get('follow_up_on') ?? '')
  const stages = ['nuevo','contactado','interesado','cerrado','descartado']
  if (!/^[0-9a-f-]{36}$/i.test(userId) || !stages.includes(stage) || note.length > 500 ||
      (followUp && !/^\d{4}-\d{2}-\d{2}$/.test(followUp))) {
    redirect(resultUrl(form, 'error', 'invalid'))
  }
  const client = await createClient()
  const { error } = await client.rpc('admin_set_sales_lead', {
    p_user_id: userId, p_stage: stage, p_note: note, p_follow_up_on: followUp || null,
  })
  if (error) redirect(resultUrl(form, 'error', 'save'))
  revalidatePath('/admin/oportunidades')
  redirect(resultUrl(form, 'ok', 'saved'))
}

/** Manual confirmation only. Opening a chat never marks the message as delivered. */
export async function recordLeadContactAction(form: FormData) {
  await requireAdmin()
  const id = String(form.get('user_id') ?? '')
  const channel = String(form.get('channel') ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(id) || !['whatsapp','telegram','email','phone'].includes(channel)) {
    redirect(resultUrl(form, 'error', 'invalid'))
  }
  const client = await createClient()
  // Never record WhatsApp outreach without the customer's explicit authorization.
  if (channel === 'whatsapp') {
    const { data, error } = await client.rpc('admin_get_lead_contacts', { p_user_ids: [id] })
    const row = Array.isArray(data) ? data[0] : null
    if (error || !row?.whatsapp_consent || !row.whatsapp_e164) {
      redirect(resultUrl(form, 'error', 'consent'))
    }
  }
  const { error } = await client.rpc('admin_log_lead_contact', {
    p_user_id: id, p_channel: channel,
  })
  if (error) redirect(resultUrl(form, 'error', 'contact'))
  revalidatePath('/admin/oportunidades')
  redirect(resultUrl(form, 'ok', 'contacted'))
}

/** Manual admin-only provider test; never sends to a customer or turns on automation. */
export async function sendOutreachTestAction() {
  await requireAdmin()
  const recipient = 'bullionteamoficial@gmail.com'
  const configured = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL)
  if (!configured) redirect('/admin/oportunidades?testmail=not_configured')
  let accepted = false
  try {
    accepted = await sendBullionEmail(
      recipient,
      'BULLION | Prueba de correo oficial',
      'Esta es una prueba controlada del sistema de emails de BULLION.\n\n' +
      'El mensaje fue enviado desde el dominio oficial. Si lo recibiste, la conexión con Resend está funcionando.\n\n' +
      'Podés responder a este correo para comprobar la recepción en el Gmail del equipo.\n\n' +
      'No se enviaron correos a clientes mediante esta prueba.',
      'bullion-premium-preview-' + new Date().toISOString().slice(0, 10),
      renderBullionEmail({
        eyebrow: 'Prueba de plantilla',
        title: 'Tu experiencia BULLION',
        intro: 'Esta es una vista de prueba del nuevo formato profesional. No es una solicitud de cliente.',
        details: [
          { label: 'Redes', value: 'BTC' },
          { label: 'Potencias', value: 'x1, x12' },
          { label: 'Precio', value: 'A confirmar con el equipo' },
        ],
        note: 'Podés responder a este mensaje y verificar que el equipo reciba las consultas comerciales.',
        actionLabel: 'Explorar BULLION',
      }),
    )
  } catch {
    accepted = false
  }
  redirect('/admin/oportunidades?testmail=' + (accepted ? 'accepted' : 'failed'))
}
