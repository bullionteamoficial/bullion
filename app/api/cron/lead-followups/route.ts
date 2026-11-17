import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { renderBullionEmail } from '@/lib/bullion-email-template'
import { sendAccountWelcomeEmails } from '@/lib/account-welcome'
import { sendPendingVerificationReminders } from '@/lib/email-verification-reminders'
import { runPendingRequestFollowups } from '@/lib/request-followups'
import { getOutreachAdminClient, getOutreachStatus, getUnsubscribeSignature, outreachIsConfigured, emailSendingEnabled, sendBullionEmail, SITE_URL } from '@/lib/outreach-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const DAY = 86_400_000

export async function GET(request: Request) {
  const header = request.headers.get('authorization') ?? ''
  const supplied = header.startsWith('Bearer ') ? header.slice(7) : ''
  const hasSecret = (secret: string | undefined) => Boolean(
    secret && supplied && Buffer.byteLength(secret) === Buffer.byteLength(supplied) &&
    timingSafeEqual(Buffer.from(secret), Buffer.from(supplied))
  )
  // Existing commercial cron secret authorizes scheduled delivery.
  // The separately stored crypto cron secret authorizes ONLY ?dry_run=1,
  // allowing a safe, read-only production test from Supabase Vault.
  const isCommercialCron = hasSecret(process.env.CRON_SECRET)
  const isReadOnly = new URL(request.url).searchParams.get('dry_run') === '1'
  if (!isCommercialCron && !(isReadOnly && hasSecret(process.env.BULLION_CRYPTO_CRON_SECRET))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const supabase = getOutreachAdminClient()
  // Authenticated, read-only diagnostics: never reserve emails, write to the
  // database, or call Resend. Safe to run against production for release checks.
  if (new URL(request.url).searchParams.get('dry_run') === '1') {
    const configuration = getOutreachStatus()
    if (!supabase) {
      return NextResponse.json({ dryRun: true, sent: 0, configured: false,
        missing: configuration.missing }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
    }
    const [pending, requestMail, followupMail] = await Promise.all([
      supabase.from('access_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('commercial_request_email_delivery').select('request_id', { count: 'exact', head: true }).not('sent_at', 'is', null),
      supabase.from('lead_outreach_delivery').select('user_id', { count: 'exact', head: true }).not('sent_at', 'is', null),
    ])
    if (pending.error || requestMail.error || followupMail.error) {
      return NextResponse.json({ dryRun: true, sent: 0, error: 'diagnostics_unavailable' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } })
    }
    return NextResponse.json({
      dryRun: true,
      sent: 0,
      configured: configuration.ready,
      sendingEnabled: configuration.sendingEnabled,
      pendingRequests: pending.count ?? 0,
      acceptedRequestEmails: requestMail.count ?? 0,
      acceptedWelcomeOrFollowupEmails: followupMail.count ?? 0,
    }, { headers: { 'Cache-Control': 'no-store' } })
  }
  if (!supabase || !outreachIsConfigured() || !emailSendingEnabled()) {
    return NextResponse.json({ error: 'Email automation not configured' }, { status: 503 })
  }
  const now = Date.now()
  let checked = 0
  let sent = 0
  const limit = 5 // Shared daily cap across account welcomes and commercial follow-ups.
  // Recover unconfirmed registrations before marketing follow-ups, within the same cap.
  const verificationReminders = await sendPendingVerificationReminders(limit)
  const accountWelcomes = await sendAccountWelcomeEmails(Math.max(0, limit - verificationReminders.accepted))
  for (let page = 1; page <= 5 && sent + accountWelcomes.sent + verificationReminders.accepted < limit; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 })
    if (error) return NextResponse.json({ error: 'Unable to load registrations' }, { status: 502 })
    const users = data.users
    if (!users.length) break
    const candidates = users.filter(user => {
      const age = now - new Date(user.created_at).getTime()
      return user.email && user.email_confirmed_at && user.user_metadata?.marketing_opt_in === true &&
        age >= DAY && age <= 8 * DAY && !user.banned_until
    })
    checked += candidates.length
    if (!candidates.length) continue
    const ids = candidates.map(user => user.id)
    const [licenses, requests, unsubscribes, deliveries, pipeline] = await Promise.all([
      supabase.from('licenses').select('user_id,starts_at,expires_at').eq('status','active').in('user_id', ids),
      supabase.from('access_requests').select('user_id').in('status', ['pending', 'approved']).in('user_id', ids),
      supabase.from('lead_outreach_unsubscribed').select('user_id').in('user_id', ids),
      supabase.from('lead_outreach_delivery').select('user_id,stage').in('user_id', ids),
      supabase.from('sales_lead_pipeline').select('user_id,stage,last_contact_at').in('user_id', ids),
    ])
    if (licenses.error || requests.error || unsubscribes.error || deliveries.error || pipeline.error) {
      return NextResponse.json({ error: 'Outreach database migration is missing or query failed' }, { status: 503 })
    }
    const active = new Set((licenses.data ?? []).filter(row =>
      new Date(row.starts_at).getTime() <= now &&
      (!row.expires_at || new Date(row.expires_at).getTime() > now)
    ).map(row => row.user_id))
    const inProgress = new Set((requests.data ?? []).map(row => row.user_id))
    const unsubscribed = new Set((unsubscribes.data ?? []).map(row => row.user_id))
    const contacted = new Set((pipeline.data ?? []).filter(row => row.last_contact_at || row.stage !== 'nuevo').map(row => row.user_id))
    const delivered = new Set((deliveries.data ?? []).map(row => row.user_id + ':' + row.stage))

    for (const user of candidates) {
      if (sent + accountWelcomes.sent + verificationReminders.accepted >= limit) break
      if (active.has(user.id) || inProgress.has(user.id) || unsubscribed.has(user.id) || contacted.has(user.id)) continue
      const age = now - new Date(user.created_at).getTime()
      const stage = age >= 3 * DAY ? '72h' : '24h'
      if (delivered.has(user.id + ':' + stage)) continue
      const sig = getUnsubscribeSignature(user.id)
      if (!sig) continue
      // Unique insert reserves the email stage, avoiding duplicates on concurrent cron runs.
      const { error: reserveError } = await supabase.from('lead_outreach_delivery').insert({ user_id: user.id, stage })
      if (reserveError) continue
      const unsubscribe = SITE_URL + '/api/outreach/unsubscribe?u=' + encodeURIComponent(user.id) + '&s=' + sig
      const subject = stage === '24h' ? 'BULLION | Tu cuenta está lista' : 'BULLION | ¿Necesitás ayuda con tu licencia?'
      const body = stage === '24h'
        ? 'Tu cuenta BULLION está lista. Podés elegir tus Networks y Powers, consultar los importes y solicitar una activación desde el dashboard.\n\n'
        : '¿Tenés dudas sobre Networks, Powers o cómo solicitar la activación? Nuestro equipo puede ayudarte.\n\n'
      let ok = false
      try {
        ok = await sendBullionEmail(user.email!, subject,
          body + 'Ver mis opciones: ' + SITE_URL + '/dashboard\n\n' +
          'Tu licencia se activa únicamente cuando se confirma la compra. No garantizamos ganancias ni resultados de minería.\n\n' +
          'Para dejar de recibir recordatorios comerciales: ' + unsubscribe,
          'bullion-onboarding-' + user.id + '-' + stage,
          renderBullionEmail({
            eyebrow: 'Tu experiencia BULLION',
            title: stage === '24h' ? 'Tu cuenta está lista' : '¿Necesitás ayuda para comenzar?',
            intro: stage === '24h'
              ? 'Ya podés explorar tu dashboard, elegir las redes y potencias disponibles y solicitar una licencia.'
              : 'Si todavía no elegiste una licencia, podés ver las opciones en tu panel. Nuestro equipo puede ayudarte con cualquier duda.',
            actionLabel: 'Ver mis opciones',
            note: 'Una vez que selecciones una licencia, te ayudaremos con los pasos para continuar.',
            unsubscribeUrl: unsubscribe,
            footerNote: 'La licencia se activa después de confirmar la compra.',
          }))
      } catch {
        ok = false
      }
      if (ok) {
        await supabase.from('lead_outreach_delivery').update({ sent_at: new Date().toISOString() }).eq('user_id', user.id).eq('stage', stage)
        sent += 1
      } else {
        // Idempotency key on the email provider limits duplicates after network errors.
        await supabase.from('lead_outreach_delivery').delete().eq('user_id', user.id).eq('stage', stage)
      }
    }
    if (users.length < 200) break
  }
  const requestFollowups = await runPendingRequestFollowups(Math.max(0, limit - sent - accountWelcomes.sent - verificationReminders.accepted))
  return NextResponse.json({ verificationReminders, accountWelcomes, registrationFollowups: { checked, sent }, requestFollowups })
}
