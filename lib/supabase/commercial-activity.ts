import 'server-only'
import { getOutreachAdminClient } from '@/lib/outreach-server'

type Activity = {
  registrations: number
  registered7d: number
  consents: number
  verifiedConsents: number
  pendingRequests: number
  unnotifiedRequests: number
  notificationsAccepted: number
  remindersAccepted: number
  requestEmailsAccepted: number
  lastReminderAt: string | null
  pendingSending: number
  recentEmailByUser: Record<string, { stage: string; sentAt: string }>
  recentRequestEmailByUser: Record<string, { stage: string; sentAt: string }>
  nextByUser: Record<string, { label: string; detail: string; tone: 'amber' | 'green' | 'muted' | 'blue'; requestAt: string | null }>
  dataError: boolean
}

/** Admin-only caller: invoke only after an admin-guarded RPC succeeds. Never expose to client code. */
export async function getCommercialActivity(visibleIds: string[]): Promise<Activity> {
  const empty: Activity = {
    registrations: 0, registered7d: 0, consents: 0, verifiedConsents: 0,
    pendingRequests: 0, unnotifiedRequests: 0, notificationsAccepted: 0,
    remindersAccepted: 0, requestEmailsAccepted: 0, lastReminderAt: null, pendingSending: 0,
    recentEmailByUser: {}, recentRequestEmailByUser: {}, nextByUser: {}, dataError: false,
  }
  const client = getOutreachAdminClient()
  if (!client) return { ...empty, dataError: true }
  const [auth, requests, delivery, leads, licenses, unsubscribes, requestEmails] = await Promise.all([
    client.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    client.from('access_requests').select('id,user_id,status,notification_status,created_at,payment_status').order('created_at',{ascending:false}),
    client.from('lead_outreach_delivery').select('user_id,stage,sent_at').order('created_at',{ascending:false}).limit(1000),
    client.from('sales_lead_pipeline').select('user_id,stage,last_contact_at'),
    client.from('licenses').select('user_id,status,starts_at,expires_at'),
    client.from('lead_outreach_unsubscribed').select('user_id'),
    client.from('commercial_request_email_delivery').select('request_id,stage,sent_at').not('sent_at','is',null).order('sent_at',{ascending:false}).limit(1000),
  ])
  if (auth.error || requests.error || delivery.error || leads.error || licenses.error || unsubscribes.error || requestEmails.error) {
    return { ...empty, dataError: true }
  }
  // Correct for the current small project. Never claim exhaustive counts if pagination is needed.
  if (auth.data.users.length === 1000) return { ...empty, dataError: true }
  const users = auth.data.users
  const now = Date.now()
  const consented = users.filter(u => u.user_metadata?.marketing_opt_in === true)
  const requestRows = requests.data ?? []
  const deliveryRows = delivery.data ?? []
  const piped = new Map((leads.data ?? []).map(x => [x.user_id,x]))
  const excludedRequests = new Set(requestRows.filter(r => r.status === 'pending' || r.status === 'approved').map(r => r.user_id))
  const excludedLicenses = new Set((licenses.data ?? []).filter(l => l.status === 'active' &&
    new Date(l.starts_at).getTime() <= now && (!l.expires_at || new Date(l.expires_at).getTime() > now)).map(l=>l.user_id))
  const excludedUnsubs = new Set((unsubscribes.data ?? []).map(r=>r.user_id))
  const sentStages = new Set(deliveryRows.map(d=>d.user_id+':'+d.stage))
  const eligible = consented.filter(u => {
    const age = now - new Date(u.created_at).getTime()
    const lead = piped.get(u.id)
    const stage = age >= 3*86400000 ? '72h' : '24h'
    return !!u.email_confirmed_at && age >= 86400000 && age <= 8*86400000 &&
      !u.banned_until && !excludedRequests.has(u.id) && !excludedLicenses.has(u.id) &&
      !excludedUnsubs.has(u.id) && !lead?.last_contact_at &&
      (!lead || lead.stage === 'nuevo') && !sentStages.has(u.id+':'+stage)
  })
  const recent: Activity['recentEmailByUser'] = {}
  const visible = new Set(visibleIds)
  for (const d of deliveryRows) {
    if (visible.has(d.user_id) && d.sent_at && !recent[d.user_id]) {
      recent[d.user_id] = { stage: d.stage, sentAt: d.sent_at }
    }
  }
  const accepted = deliveryRows.filter(x=>x.sent_at)
  const usersByRequest = new Map(requestRows.map(row => [row.id,row.user_id]))
  const recentRequestEmailByUser: Activity['recentRequestEmailByUser'] = {}
  for (const record of requestEmails.data ?? []) {
    const userId = usersByRequest.get(record.request_id)
    if (userId && visible.has(userId) && record.sent_at && !recentRequestEmailByUser[userId]) {
      recentRequestEmailByUser[userId] = { stage: record.stage, sentAt: record.sent_at }
    }
  }
  const latestRequest = new Map<string, (typeof requestRows)[number]>()
  for (const req of requestRows) {
    if (!latestRequest.has(req.user_id)) latestRequest.set(req.user_id, req)
  }
  const userIndex = new Map(users.map(u => [u.id, u]))
  const nextByUser: Activity['nextByUser'] = {}
  for (const id of visible) {
    const u = userIndex.get(id)
    if (!u) continue
    const lead = piped.get(id)
    const request = latestRequest.get(id)
    const requestAt = request?.created_at ?? null
    const latestEmail = recentRequestEmailByUser[id]
    const marketing = u.user_metadata?.marketing_opt_in === true
    const age = now - new Date(u.created_at).getTime()
    const expected = age >= 3*86400000 ? '72h' : '24h'
    let label = 'Revisar cliente'
    let detail = 'Consultar su ficha'
    let tone: 'amber' | 'green' | 'muted' | 'blue' = 'muted'
    if (lead?.stage === 'cerrado' || lead?.stage === 'descartado') {
      label = 'Sin acción pendiente'; detail = 'Oportunidad cerrada'; tone = 'green'
    } else if (request?.status === 'pending') {
      label = latestEmail ? 'Esperar respuesta / gestionar pago' : 'Enviar instrucciones y gestionar pago'
      detail = latestEmail ? 'Correo comercial aceptado por Resend' : 'Solicitud pendiente de atención'
      tone = 'amber'
    } else if (request?.status === 'approved') {
      label = 'Revisar activación'; detail = 'Solicitud aprobada'; tone = 'amber'
    } else if (lead?.last_contact_at || (lead && lead.stage !== 'nuevo')) {
      label = 'Continuar conversación'; detail = 'Contacto comercial registrado'; tone = 'blue'
    } else if (!u.email_confirmed_at) {
      label = 'Esperando confirmación de email'; detail = 'Supabase gestiona la verificación'; tone = 'muted'
    } else if (!marketing) {
      label = 'Sin recordatorios automáticos'; detail = 'No autorizó emails comerciales'; tone = 'muted'
    } else if (excludedUnsubs.has(id)) {
      label = 'No enviar emails'; detail = 'Se dio de baja'; tone = 'muted'
    } else if (excludedLicenses.has(id)) {
      label = 'Licencia activa'; detail = 'No necesita recordatorios de registro'; tone = 'green'
    } else if (sentStages.has(id + ':' + expected)) {
      label = 'Esperando respuesta'; detail = 'Recordatorio ' + expected + ' ya aceptado'; tone = 'green'
    } else if (age > 8*86400000) {
      label = 'Revisión comercial manual'; detail = 'Fuera de la ventana automática'; tone = 'blue'
    } else if (age < 86400000) {
      label = 'Recordatorio programado'; detail = 'A partir de 24 h, en el próximo cron'; tone = 'blue'
    } else {
      label = 'Recordatorio automático pendiente'; detail = 'Se procesará en el próximo cron diario'; tone = 'blue'
    }
    nextByUser[id] = { label, detail, tone, requestAt }
  }
  return {
    registrations: users.length,
    registered7d: users.filter(u=>now-new Date(u.created_at).getTime()<=7*86400000).length,
    consents: consented.length,
    verifiedConsents: consented.filter(u=>u.email_confirmed_at).length,
    pendingRequests: requestRows.filter(x=>x.status==='pending').length,
    unnotifiedRequests: requestRows.filter(x=>x.status==='pending' && x.notification_status!=='sent').length,
    notificationsAccepted: requestRows.filter(x=>x.notification_status==='sent').length,
    remindersAccepted: accepted.length,
    requestEmailsAccepted: (requestEmails.data ?? []).length,
    lastReminderAt: accepted[0]?.sent_at ?? null,
    pendingSending: eligible.length,
    recentEmailByUser: recent,
    recentRequestEmailByUser,
    nextByUser,
    dataError: false,
  }
}
