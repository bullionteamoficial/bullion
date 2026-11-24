import 'server-only'
import { renderBullionEmail } from '@/lib/bullion-email-template'
import { getOutreachAdminClient, sendBullionEmail, SITE_URL } from '@/lib/outreach-server'

const DAY = 86_400_000

/** One account-service welcome per confirmed recent registration.
 * This is not a marketing reminder: it only explains how to use the account.
 * Promotional follow-ups remain opt-in and independently unsubscribable.
 */
export async function sendAccountWelcomeEmails(maxEmails: number) {
  const db = getOutreachAdminClient()
  if (!db || maxEmails < 1) return { checked: 0, sent: 0, failed: !db }
  let checked = 0
  let sent = 0
  const now = Date.now()
  for (let page = 1; page <= 5 && sent < maxEmails; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 })
    if (error) return { checked, sent, failed: true }
    for (const user of data.users) {
      if (sent >= maxEmails) break
      const age = now - new Date(user.created_at).getTime()
      if (!user.email || !user.email_confirmed_at || user.banned_until ||
          age < 0 || age > 60 * DAY) continue
      checked++
      // Do not send a welcome after an earlier successful onboarding follow-up.
      const { data: previous, error: previousError } = await db.from('lead_outreach_delivery')
        .select('stage').eq('user_id', user.id).not('sent_at', 'is', null).limit(1)
      if (previousError) return { checked, sent, failed: true }
      if (previous?.length) continue
      const { error: reserveError } = await db.from('lead_outreach_delivery')
        .insert({ user_id: user.id, stage: 'welcome' })
      if (reserveError) continue
      let accepted = false
      try {
        accepted = await sendBullionEmail(
          user.email,
          'BULLION | Tu cuenta está lista',
          'Tu cuenta BULLION está confirmada.\n\nPara comenzar:\n1. Ingresá a tu panel.\n2. Elegí una licencia con precio público.\n3. Creá la orden y pagá el importe exacto en USDT por BEP20.\n4. Tu licencia se activará automáticamente después de verificar válidamente el pago.\n\nLas configuraciones sin precio público requieren cotización.\n\nAccedé a tu cuenta: ' + SITE_URL + '/dashboard\n\nSi necesitás ayuda, respondé a este correo.\n\nBULLION | Soporte',
          'bullion-account-welcome-' + user.id,
          renderBullionEmail({
            eyebrow: 'Bienvenido a BULLION',
            title: 'Tu cuenta está lista',
            intro: 'Ya confirmaste tu correo. Desde tu panel podés elegir una licencia con precio público, crear la orden y pagar con USDT por BEP20. La activación ocurre automáticamente después de verificar válidamente el pago.',
            actionLabel: 'Entrar a mi panel',
            note: 'Las configuraciones sin precio público requieren cotización. Si necesitás ayuda, respondé a este correo.',
            footerNote: 'Este mensaje es una guía de uso de tu cuenta, no un recordatorio comercial.',
          }),
        )
      } catch {
        accepted = false
      }
      if (accepted) {
        const { error: updateError } = await db.from('lead_outreach_delivery')
          .update({ sent_at: new Date().toISOString() }).eq('user_id', user.id).eq('stage', 'welcome')
        if (updateError) console.error('BULLION welcome email accepted but delivery log failed')
        sent++
      } else {
        await db.from('lead_outreach_delivery').delete().eq('user_id', user.id).eq('stage', 'welcome')
      }
    }
    if (data.users.length < 200) break
  }
  return { checked, sent, failed: false }
}
