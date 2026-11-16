import 'server-only'
import { getOutreachAdminClient } from '@/lib/outreach-server'
import { sendRequestSalesEmail } from '@/lib/request-sales-mail'

/** Daily follow-ups for recent unanswered unpaid purchase inquiries.
 * Legacy requests are excluded from automatic retrospective outreach.
 */
export async function runPendingRequestFollowups(maxEmails: number) {
  const db = getOutreachAdminClient()
  if (!db || maxEmails < 1) return { checked: 0, sent: 0, failed: true }
  const now = Date.now()
  const { data, error } = await db.from('access_requests')
    .select('id,user_id,created_at,payment_status')
    .eq('status','pending')
    .gte('created_at','2026-11-06T00:00:00Z')
    .lte('created_at',new Date(now-24*3600*1000).toISOString())
    .gte('created_at',new Date(now-8*86400000).toISOString())
    .order('created_at',{ascending:true}).limit(100)
  if (error) return { checked: 0, sent: 0, failed: true }
  let checked = 0, sent = 0
  for (const req of data ?? []) {
    if (sent >= maxEmails) break
    if (req.payment_status === 'paid') continue
    checked++
    const { data: lead, error: leadError } = await db.from('sales_lead_pipeline')
      .select('stage,last_contact_at').eq('user_id',req.user_id).maybeSingle()
    if (leadError) return { checked, sent, failed: true }
    if (lead && (lead.last_contact_at || lead.stage !== 'nuevo')) continue
    const age = now-new Date(req.created_at).getTime()
    const stage = age >= 72*3600*1000 ? '72h' : '24h'
    const result = await sendRequestSalesEmail(req.id,stage)
    if (result === 'sent') sent++
  }
  return { checked, sent, failed: false }
}
