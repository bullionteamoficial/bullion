import 'server-only'
import { getOutreachAdminClient, sendBullionEmail, emailSendingEnabled, SITE_URL, getUnsubscribeSignature } from '@/lib/outreach-server'
import { renderBullionEmail } from '@/lib/bullion-email-template'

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
  const isReminder = stage === '24h' || stage === '72h'
  if (isReminder) {
    if (account.user.user_metadata?.marketing_opt_in !== true) return 'skipped'
    const { data: optedOut, error: optError } = await db.from('lead_outreach_unsubscribed')
      .select('user_id').eq('user_id', req.user_id).maybeSingle()
    if (optError || optedOut) return 'skipped'
  }
  const { data: existing, error: existingError } = await db.from('commercial_request_email_delivery')
    .select('sent_at').eq('request_id', req.id).eq('stage', stage).maybeSingle()
  // A failed tracking lookup must never authorize a duplicate email.
  if (existingError) return 'failed'
  if (existing) return 'duplicate'
  if (stage === 'manual') {
    // The old admin button must not send again if an automatic confirmation
    // or another follow-up has already been accepted for this request.
    const { data: previous, error: priorError } = await db.from('commercial_request_email_delivery')
      .select('stage').eq('request_id', req.id).not('sent_at', 'is', null).limit(1)
    if (priorError) return 'failed'
    if (previous?.length) return 'duplicate'
  }

  // Check unsubscribe support before reserving a unique delivery stage.
  // Otherwise a missing signing key leaves a permanent unsent reservation.
  const unsubscribeSig = isReminder ? getUnsubscribeSignature(req.user_id) : null
  if (isReminder && !unsubscribeSig) return 'failed'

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
  const unsubscribeUrl = unsubscribeSig
    ? SITE_URL + '/api/outreach/unsubscribe?u=' + encodeURIComponent(req.user_id) + '&s=' + unsubscribeSig
    : undefined
  const title = stage === '24h' ? '¿Seguimos con tu licencia?' :
    stage === '72h' ? 'Tu solicitud sigue pendiente' : 'Continuemos con tu licencia'
  const html = renderBullionEmail({
    eyebrow: 'Licencia BULLION',
    title,
    intro: stage === 'initial' || stage === 'manual'
      ? 'Recibimos tu solicitud. Estos son los datos que seleccionaste. Nuestro equipo puede ayudarte a avanzar con la compra.'
      : 'Tu solicitud de BULLION sigue abierta. Si querés continuar, estamos para ayudarte.',
    details: [
      { label: 'Redes', value: networks },
      { label: 'Potencias', value: powers },
      { label: 'Precio', value: req.price_pending || req.initial_price_usd == null
        ? 'A confirmar con el equipo'
        : 'Primer mes: USD ' + req.initial_price_usd +
          (req.renewal_price_usd == null ? '' : ' · Renovación: USD ' + req.renewal_price_usd + '/mes') },
    ],
    note: req.price_pending || req.initial_price_usd == null
      ? 'Para conocer el importe final y los pasos de pago, respondé a este correo. Te atenderemos personalmente.'
      : 'Respondé a este correo para confirmar el importe final y recibir las instrucciones de pago.',
    actionLabel: 'Continuar mi solicitud',
    unsubscribeUrl,
    footerNote: 'Tu licencia se activará después de que el equipo confirme el pago. No es necesario enviar comprobantes a sitios externos.',
  })
  let accepted = false
  try {
    accepted = await sendBullionEmail(email, subject,
      body + (unsubscribeUrl ? '\n\nCancelar recordatorios comerciales: ' + unsubscribeUrl : ''),
      'bullion-request-'+req.id+'-'+stage, html)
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
