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
