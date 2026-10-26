'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export async function saveLeadAction(form: FormData) {
  await requireAdmin()
  const userId = String(form.get('user_id') ?? '')
  const stage = String(form.get('stage') ?? '')
  const note = String(form.get('note') ?? '')
  const followUp = String(form.get('follow_up_on') ?? '')
  const page = Number(form.get('page'))
  const safePage = Number.isInteger(page) && page > 0 && page < 100000 ? page : 1
  const stages = ['nuevo','contactado','interesado','cerrado','descartado']
  if (!/^[0-9a-f-]{36}$/i.test(userId) || !stages.includes(stage) || note.length > 500 ||
      (followUp && !/^\d{4}-\d{2}-\d{2}$/.test(followUp))) {
    redirect('/admin/oportunidades?page=' + safePage + '&error=invalid')
  }
  const client = await createClient()
  const { error } = await client.rpc('admin_set_sales_lead', {
    p_user_id: userId, p_stage: stage, p_note: note, p_follow_up_on: followUp || null,
  })
  if (error) redirect('/admin/oportunidades?page=' + safePage + '&error=save')
  revalidatePath('/admin/oportunidades')
  redirect('/admin/oportunidades?page=' + safePage + '&ok=saved')
}

/** Manual confirmation only. Opening a chat never marks the message as delivered. */
export async function recordLeadContactAction(form: FormData) {
  await requireAdmin()
  const id = String(form.get('user_id') ?? '')
  const channel = String(form.get('channel') ?? '')
  const page = Number(form.get('page'))
  const safePage = Number.isInteger(page) && page > 0 && page < 100000 ? page : 1
  if (!/^[0-9a-f-]{36}$/i.test(id) || !['whatsapp','telegram','email','phone'].includes(channel)) {
    redirect('/admin/oportunidades?page=' + safePage + '&error=invalid')
  }
  const client = await createClient()
  // Never record WhatsApp outreach without the customer's explicit authorization.
  if (channel === 'whatsapp') {
    const { data, error } = await client.rpc('admin_get_lead_contacts', { p_user_ids: [id] })
    const row = Array.isArray(data) ? data[0] : null
    if (error || !row?.whatsapp_consent || !row.whatsapp_e164) {
      redirect('/admin/oportunidades?page=' + safePage + '&error=consent')
    }
  }
  const { error } = await client.rpc('admin_log_lead_contact', {
    p_user_id: id, p_channel: channel,
  })
  if (error) redirect('/admin/oportunidades?page=' + safePage + '&error=contact')
  revalidatePath('/admin/oportunidades')
  redirect('/admin/oportunidades?page=' + safePage + '&ok=contacted')
}
