import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export function getOutreachAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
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

export async function sendBullionEmail(recipient: string, subject: string, body: string, idempotencyKey?: string) {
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
    body: JSON.stringify({ from, to: [recipient], subject, text: body }),
    cache: 'no-store',
  })
  return response.ok
}

export async function notifyTeamOfRequest(email: string, networks: string[], powers: number[], channel: string) {
  const inbox = process.env.BULLION_SALES_ALERT_EMAIL
  if (!inbox || !process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) return
  try {
    await sendBullionEmail(inbox, 'BULLION — Nueva solicitud de activación',
      'Nueva solicitud de licencia.\n\nCuenta: ' + email +
      '\nNetworks: ' + networks.join(', ') +
      '\nPowers: ' + (powers.length ? powers.map(p => 'x' + p).join(', ') : 'x1') +
      '\nCanal preferido: ' + channel +
      '\n\nRevisar: https://bullion-mu.vercel.app/admin/requests')
  } catch {
    // Notification failures must not block a real customer request.
  }
}
