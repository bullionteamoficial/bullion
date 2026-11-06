'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { sendRequestSalesEmail } from '@/lib/request-sales-mail'

/** Explicitly contact an older pending request, without sending to the whole historical database. */
export async function emailPendingRequestAction(form: FormData) {
  await requireAdmin()
  const requestId = String(form.get('request_id') ?? '')
  if (!/^[a-f0-9-]{36}$/i.test(requestId)) redirect('/admin/requests?email=invalid')
  const result = await sendRequestSalesEmail(requestId,'manual')
  if (result === 'sent') {
    const client = await createClient()
    const { data: request } = await client.from('access_requests').select('user_id').eq('id',requestId).maybeSingle()
    if (request?.user_id) {
      const { error } = await client.rpc('admin_log_lead_contact', { p_user_id: request.user_id, p_channel: 'email' })
      if (error) console.error('BULLION sent request email but could not log contact')
    }
  }
  revalidatePath('/admin/requests')
  revalidatePath('/admin/oportunidades')
  redirect('/admin/requests?email='+result)
}
