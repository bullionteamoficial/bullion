import 'server-only'

import { getOutreachAdminClient } from '@/lib/outreach-server'

export type EmailTracking = {
  stage: 'initial' | 'manual' | '24h' | '72h'
  sentAt: string | null
  startedAt: string
}

export type RequestEmailStatus = {
  emails: EmailTracking[]
  accepted: EmailTracking[]
  pending: boolean
}

export type RequestEmailStatusResult = {
  byRequest: Record<string, RequestEmailStatus>
  error: boolean
}

/** Call only inside the admin-authenticated page, after the admin RPC has authorized the viewer. */
export async function getRequestEmailStatuses(requestIds: string[]): Promise<RequestEmailStatusResult> {
  if (requestIds.length === 0) return { byRequest: {}, error: false }
  const db = getOutreachAdminClient()
  if (!db) return { byRequest: {}, error: true }
  const { data, error } = await db.from('commercial_request_email_delivery')
    .select('request_id,stage,sent_at,created_at')
    .in('request_id', requestIds)
    .order('created_at', { ascending: false })
  if (error) return { byRequest: {}, error: true }

  const byRequest: Record<string, RequestEmailStatus> = {}
  for (const row of data ?? []) {
    if (!byRequest[row.request_id]) byRequest[row.request_id] = { emails: [], accepted: [], pending: false }
    const mail: EmailTracking = {
      stage: row.stage as EmailTracking['stage'],
      sentAt: row.sent_at,
      startedAt: row.created_at,
    }
    byRequest[row.request_id].emails.push(mail)
    if (mail.sentAt) byRequest[row.request_id].accepted.push(mail)
    else byRequest[row.request_id].pending = true
  }
  return { byRequest, error: false }
}
