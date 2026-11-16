import 'server-only'
import { SITE_URL } from '@/lib/site'
export { SITE_URL } from '@/lib/site'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { renderBullionEmail } from '@/lib/bullion-email-template'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export function getOutreachAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createSupabaseClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

export function outreachIsConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL && process.env.OUTREACH_SIGNING_SECRET && getOutreachAdminClient())
}

export function getUnsubscribeSignature(userId: string) {
  const secret = process.env.OUTREACH_SIGNING_SECRET
  if (!secret) return null
  return createHmac('sha256', secret).update('bullion:unsubscribe:' + userId).digest('hex')
}

export function verifyUnsubscribeSignature(userId: string, signature: string) {
  if (!/^[a-f\d-]{36}$/i.test(userId) || !/^[a-f\d]{64}$/i.test(signature)) return false
  const expected = getUnsubscribeSignature(userId)
  if (!expected) return false
  return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(signature, 'hex'))
}

export async function sendBullionEmail(recipient: string, subject: string, body: string, idempotencyKey?: string, html?: string) {
  const key = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM_EMAIL
  if (!key || !from) return false
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + key,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: JSON.stringify({ from, to: [recipient], subject, text: body,
      ...(html ? { html } : {}),
      ...(process.env.BULLION_SALES_ALERT_EMAIL?.includes('@') ? { reply_to: process.env.BULLION_SALES_ALERT_EMAIL } : {}),
    }),
    cache: 'no-store',
  })
  if (!response.ok) console.error('BULLION email provider rejected message', { status: response.status })
  return response.ok
}


/** Commercial and welcome email stay off until the sender domain is verified and this flag is set. */
export function emailSendingEnabled() {
  return process.env.OUTREACH_SENDING_ENABLED === 'true'
}

/** Names only: never expose values. Used by the admin CRM to show what is missing. */
export function getOutreachStatus() {
  const missing = ['RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'OUTREACH_SIGNING_SECRET', 'CRON_SECRET']
    .filter(name => !process.env[name])
  if (!process.env.SUPABASE_SECRET_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    missing.push('SUPABASE_SECRET_KEY o SUPABASE_SERVICE_ROLE_KEY')
  }
  return {
    missing,
    alertInbox: Boolean(process.env.BULLION_SALES_ALERT_EMAIL),
    sendingEnabled: emailSendingEnabled(),
    ready: missing.length === 0 && emailSendingEnabled(),
  }
}

/** Transactional acknowledgement for a newly submitted request.
 * The customer-facing sender is gated separately from administrator alerts.
 */
export async function acknowledgeAccessRequest(input: { requestId: string; email: string; networks: string[] }) {
  if (!emailSendingEnabled() || !input.email) return false
  try {
    return await sendBullionEmail(
      input.email,
      'BULLION | Recibimos tu solicitud',
      'Recibimos correctamente tu solicitud de licencia BULLION.\n\n' +
        'Redes solicitadas: ' + input.networks.join(', ') + '\n' +
        'Nuestro equipo revisará la solicitud y te contactará para continuar.\n\n' +
        'Podés consultar tu cuenta en: ' + SITE_URL + '/dashboard\n\n' +
        'Si necesitás ayuda, respondé a este correo.\n\n' +
        'BULLION | Soporte comercial',
      'bullion-request-ack-' + input.requestId,
      renderBullionEmail({
        eyebrow: 'Solicitud recibida',
        title: 'Ya recibimos tu solicitud',
        intro: 'Registramos tu interés en BULLION. Podés consultar la solicitud en tu panel o responder a este correo para recibir ayuda.',
        details: [{ label: 'Redes', value: input.networks.join(', ') }],
        actionLabel: 'Ver mi solicitud',
      }),
    )
  } catch {
    return false
  }
}

export type TeamNotification = {
  requestId: string
  email: string
  networks: string[]
  powers: number[]
  licenseType: 'network' | 'multi_chain'
  welcome: boolean
  initialPrice: number | null
  renewalPrice: number | null
  pricePending: boolean
  channel: 'whatsapp' | 'telegram' | 'email'
  contact: string | null
  campaign: string | null
}

export type NotificationStatus = 'sent' | 'skipped' | 'failed'

/** Returns what actually happened so it can be stored with the request; it never throws. */
export async function notifyTeamOfRequest(n: TeamNotification): Promise<NotificationStatus> {
  const inbox = process.env.BULLION_SALES_ALERT_EMAIL
  if (!inbox || !process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) return 'skipped'
  const price = n.initialPrice === null ? 'a consultar' : 'USD ' + n.initialPrice + (n.pricePending ? ' + a consultar' : '')
  const renewal = n.renewalPrice === null ? 'a consultar' : 'USD ' + n.renewalPrice + (n.pricePending ? ' + a consultar' : '') + '/mes'
  try {
    const sent = await sendBullionEmail(inbox, 'BULLION - Nueva solicitud de activación',
      'Nueva solicitud de licencia.\n\nSolicitud: ' + n.requestId +
      '\nCuenta: ' + n.email +
      '\nTipo: ' + (n.licenseType === 'multi_chain' ? 'Multi-Chain' : 'Network') +
      '\nNetworks: ' + n.networks.join(', ') +
      '\nPowers: x1' + (n.powers.length ? ', ' + n.powers.map(p => 'x' + p).join(', ') : '') +
      '\nPrimer mes cotizado: ' + price +
      '\nRenovación cotizada: ' + renewal +
      (n.welcome ? '\nWelcome: solicitado (validar elegibilidad en el panel)' : '') +
      '\nCanal preferido: ' + n.channel + (n.contact ? ' (' + n.contact + ')' : '') +
      (n.campaign ? '\nCampaña: ' + n.campaign : '') +
      '\n\nRevisar: ' + SITE_URL + '/admin/requests',
      'request-' + n.requestId)
    return sent ? 'sent' : 'failed'
  } catch {
    return 'failed'
  }
}
