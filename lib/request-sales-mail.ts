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
  const requiresQuote = req.price_pending || req.initial_price_usd == null
  const purchaseGuidance = requiresQuote
    ? 'Tu configuración requiere una cotización personalizada. Respondé a este correo si querés recibir el importe y los pasos correspondientes antes de pagar.'
    : 'Primer mes: USD ' + req.initial_price_usd +
      (req.renewal_price_usd != null ? '\nRenovación mensual: USD ' + req.renewal_price_usd : '') +
      '\nPodés ingresar a tu Dashboard, crear la orden y pagar el importe exacto en USDT por BEP20.'
  const subject = stage === '24h' ? 'BULLION | ¿Seguimos con tu licencia?' :
    stage === '72h' ? 'BULLION | Tu solicitud sigue pendiente' :
    'BULLION | Continuemos con tu solicitud de licencia'
  const intro = stage === '24h' ? 'Te escribimos por tu solicitud de BULLION. Todavía está pendiente.\n\n' :
    stage === '72h' ? 'Tu solicitud de BULLION sigue pendiente. Si querés continuar, podemos ayudarte a completarla.\n\n' :
    'Gracias por solicitar tu licencia de BULLION. Ya recibimos tus preferencias.\n\n'
  const nextStep = requiresQuote
    ? 'Si querés continuar con la cotización, respondé directamente a este email. También podés usar WhatsApp o Telegram como canales opcionales de soporte.'
    : 'Para comprar, ingresá a tu Dashboard y creá la orden de pago. No necesitás aprobación manual ni enviar comprobantes: el sistema verifica la blockchain.'
  const body = intro + 'Redes: ' + networks + '\nPotencias: ' + powers + '\n\n' + purchaseGuidance +
    '\n\n' + nextStep + '\n' +
    'Revisá tu cuenta en ' + SITE_URL + '/dashboard\n\n' +
    'Una licencia disponible se activa automáticamente después de verificar válidamente el pago.\n\nBULLION | Equipo comercial'
  const unsubscribeUrl = unsubscribeSig
    ? SITE_URL + '/api/outreach/unsubscribe?u=' + encodeURIComponent(req.user_id) + '&s=' + unsubscribeSig
    : undefined
  const title = stage === '24h' ? '¿Seguimos con tu licencia?' :
    stage === '72h' ? 'Tu solicitud sigue pendiente' : 'Continuemos con tu licencia'
  const html = renderBullionEmail({
    eyebrow: 'Licencia BULLION',
    title,
    intro: requiresQuote
      ? 'Recibimos tu solicitud para una configuración a cotizar. Nuestro equipo puede confirmar el importe y los pasos correspondientes.'
      : 'Tu configuración tiene precio público y podés comprarla directamente desde tu Dashboard con USDT BEP20.',
    details: [
      { label: 'Redes', value: networks },
      { label: 'Potencias', value: powers },
      { label: 'Precio', value: requiresQuote
        ? 'A cotizar'
        : 'Primer mes: USD ' + req.initial_price_usd +
          (req.renewal_price_usd == null ? '' : ' · Renovación: USD ' + req.renewal_price_usd + '/mes') },
    ],
    note: requiresQuote
      ? 'Respondé a este correo si querés recibir la cotización. No envíes fondos antes de recibir las instrucciones correspondientes.'
      : 'Ingresá a tu Dashboard, creá la orden y pagá el importe exacto en USDT por BEP20. No necesitás aprobación manual.',
    actionLabel: requiresQuote ? 'Consultar mi cotización' : 'Comprar desde mi panel',
    unsubscribeUrl,
    footerNote: 'Las licencias disponibles se activan automáticamente después de verificar válidamente el pago en la blockchain.',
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
