import 'server-only'
import { renderBullionEmail } from '@/lib/bullion-email-template'
import {
  getOutreachAdminClient, sendBullionEmail, emailSendingEnabled, SITE_URL,
} from '@/lib/outreach-server'

const HOUR = 3_600_000
const DAY = 24 * HOUR
const MAX_AGE = 60 * DAY

/** A single, essential account-verification reminder; never marketing.
 * Reuses the existing verified Resend sender and commercial cron daily cap.
 * Each user is reserved in a private table before sending to avoid duplicates.
 */
export async function sendPendingVerificationReminders(maxEmails: number) {
  const db = getOutreachAdminClient()
  if (!db || !emailSendingEnabled() || maxEmails <= 0) {
    return { checked: 0, accepted: 0, unavailable: !db || !emailSendingEnabled() }
  }
  let checked = 0
  let accepted = 0
  const now = Date.now()
  for (let page = 1; page <= 5 && accepted < maxEmails; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 })
    if (error) return { checked, accepted, error: 'auth_list_unavailable' }
    for (const user of data.users) {
      if (accepted >= maxEmails) break
      const age = now - new Date(user.created_at).getTime()
      if (!user.email || user.email_confirmed_at || user.banned_until ||
          age < DAY || age > MAX_AGE) continue
      checked++
      // A unique primary key prevents concurrent cron invocations sending twice.
      const { error: reservedError } = await db.from('email_verification_reminders')
        .insert({ user_id: user.id })
      if (reservedError) {
        // Duplicate or schema unavailable: never send without an idempotency record.
        continue
      }
      try {
        const { data: current, error: currentError } = await db.auth.admin.getUserById(user.id)
        if (currentError || !current.user || current.user.email_confirmed_at ||
            current.user.email !== user.email) {
          // Retain reservation when status is uncertain; prevents unintended sends.
          continue
        }
        // The one-time link verifies ownership of the email address, unlike
        // manually setting email_confirmed_at. Never persist or log this secret.
        const { data: link, error: linkError } = await db.auth.admin.generateLink({
          type: 'magiclink',
          email: user.email,
          options: { redirectTo: SITE_URL + '/dashboard' },
        })
        if (linkError || !link.properties?.action_link) {
          await db.from('email_verification_reminders').delete()
            .eq('user_id', user.id).is('sent_at', null)
          continue
        }
        const action = link.properties.action_link
        const expectedOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin
        if (new URL(action).origin !== expectedOrigin) {
          // Do not deliver an untrusted verification URL.
          continue
        }
        const subject = 'BULLION | Confirmá tu correo y accedé a tu cuenta'
        const body = 'Hola,\n\nTu cuenta BULLION todavía está pendiente de verificación. ' +
          'Para completar el registro, abrí este enlace personal de un solo uso:\n\n' +
          action + '\n\nSi ya confirmaste el correo, no necesitás hacer nada. ' +
          'Si no solicitaste una cuenta BULLION, ignorá este mensaje.\n\n' +
          'Si el enlace vence, podés solicitar uno nuevo desde ' + SITE_URL + '/login.\n\n' +
          'BULLION | Soporte'
        const html = renderBullionEmail({
          eyebrow: 'Verificá tu cuenta',
          title: 'Tu cuenta BULLION te está esperando',
          intro: 'Tu correo todavía no está confirmado. Usá este enlace personal para completar el registro y acceder a tu cuenta.\n\nSi no solicitaste la cuenta, ignorá este mensaje.',
          actionLabel: 'Confirmar mi correo',
          actionUrl: action,
          note: 'Este enlace es de un solo uso y vence por seguridad. Si vence, podés pedir uno nuevo en la pantalla de acceso.',
          footerNote: 'Mensaje de seguridad de tu cuenta. No contiene promociones.',
        })
        const sent = await sendBullionEmail(
          user.email, subject, body, 'bullion-email-verification-' + user.id, html,
        )
        if (sent) {
          await db.from('email_verification_reminders')
            .update({ sent_at: new Date().toISOString() }).eq('user_id', user.id)
          accepted++
        } else {
          await db.from('email_verification_reminders').delete()
            .eq('user_id', user.id).is('sent_at', null)
        }
      } catch {
        // A transient provider failure may be retried later. Do not print addresses/tokens.
        await db.from('email_verification_reminders').delete()
          .eq('user_id', user.id).is('sent_at', null)
      }
    }
    if (data.users.length < 200) break
  }
  return { checked, accepted, unavailable: false }
}
