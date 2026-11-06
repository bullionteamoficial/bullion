import 'server-only'
import { getOutreachAdminClient, sendBullionEmail, emailSendingEnabled, SITE_URL } from '@/lib/outreach-server'

export type RequestEmailStage = 'initial' | '24h' | '72h' | 'manual'

/** One message per request/stage. Only a pending unpaid request can receive a payment discussion. */
export async function sendRequestSalesEmail(requestId: string, stage: RequestEmailStage): Promise<'sent'|'duplicate'|'skipped'|'failed'> {
  if (!emailSendingEnabled() || !/^[a-f0-9-]{36}$/i.test(requestId)) return 'skipped'
  const db = getOutreachAdminClient()
  if (!db) return 'failed'
  const { data: req, error } = await db.from('access_requests')
    .select('id,user_id,status,payment_status,requested_networks,requested_powers,price_pending,initial_price_usd,renewal_price_usd,created_at')
    .eq('id', requestId).maybeSingle()
  if (error || !req) return 'failed'
  if (req.status !== 'pending' || req.payment_status === 'paid') return 'skipped'
  const { data: account, error: accountError } = await db.auth.admin.getUserById(req.user_id)
  const email = account?.user?.email
  if (accountError || !email || !account?.user?.email_confirmed_at) return 'skipped'
  const { data: existing } = await db.from('commercial_request_email_delivery')
    .select('sent_at').eq('request_id', req.id).eq('stage', stage).maybeSingle()
  if (existing) return 'duplicate'

  // Reserve this request/stage so repeated actions and cron runs do not double-send.
  const { error: reserveError } = await db.from('commercial_request_email_delivery')
    .insert({ request_id: req.id, stage })
  if (reserveError) return 'duplicate'

  const networks = (req.requested_networks ?? []).join(', ') || 'a confirmar'
  const powers = (req.requested_powers ?? []).map((p: number) => 'x'+p).join(', ') || 'x1'
  const quote = req.price_pending || req.initial_price_usd == null
    ? 'Tu solicitud requiere una cotización personalizada. Respondé a este correo para que confirmemos el importe y los pasos de pago.'
    : 'Importe de referencia del primer mes: USD ' + req.initial_price_usd +
      (req.renewal_price_usd != null ? '\nRenovación mensual prevista: USD ' + req.renewal_price_usd : '') +
      '\nRespondé para confirmar el importe final y recibir las instrucciones de pago.'
  const subject = stage === '24h' ? 'BULLION | ¿Seguimos con tu licencia?' :
    stage === '72h' ? 'BULLION | Tu solicitud sigue pendiente' :
    'BULLION | Continuemos con tu solicitud de licencia'
  const intro = stage === '24h' ? 'Te escribimos por tu solicitud de BULLION. Todavía está pendiente.\n\n' :
    stage === '72h' ? 'Tu solicitud de BULLION sigue pendiente. Si querés continuar, podemos ayudarte a completarla.\n\n' :
    'Gracias por solicitar tu licencia de BULLION. Ya recibimos tus preferencias.\n\n'
  const body = intro + 'Redes: ' + networks + '\nPotencias: ' + powers + '\n\n' + quote +
    '\n\nPara avanzar, respondé directamente a este email con tus dudas o confirmación. Un integrante del equipo te ayudará a completar la compra.\n' +
    'También podés revisar tu solicitud en ' + SITE_URL + '/dashboard\n\n' +
    'Si ya concretaste el pago o no querés continuar, respondé a este correo para actualizar el estado.\n\nBULLION | Equipo comercial'
  let accepted = false
  try {
    accepted = await sendBullionEmail(email, subject, body, 'bullion-request-'+req.id+'-'+stage)
  } catch {
    accepted = false
  }
  if (accepted) {
    const { error: updateError } = await db.from('commercial_request_email_delivery')
      .update({ sent_at: new Date().toISOString() }).eq('request_id', req.id).eq('stage',stage)
    if (updateError) console.error('BULLION request email accepted but delivery log failed', { stage })
    return 'sent'
  }
  await db.from('commercial_request_email_delivery').delete().eq('request_id',req.id).eq('stage',stage)
  return 'failed'
}
