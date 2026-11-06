'use client'

import { useEffect, useState } from 'react'
import { createClient, authRedirectUrl, getAuthError, isValidEmail } from '@/lib/supabase/client'

export function EmailConfirmationHelp({ email, lang, initialCooldownSeconds = 0 }: { email: string; lang: 'es' | 'en'; initialCooldownSeconds?: number }) {
  const [busy, setBusy] = useState(false)
  const [seconds, setSeconds] = useState(initialCooldownSeconds)
  const [feedback, setFeedback] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (seconds <= 0) return
    const timer = window.setTimeout(() => setSeconds(value => Math.max(0, value - 1)), 1000)
    return () => window.clearTimeout(timer)
  }, [seconds])

  async function resend() {
    if (busy || seconds > 0 || !isValidEmail(email.trim())) return
    setBusy(true)
    setFeedback('')
    setFailed(false)
    try {
      const { error } = await createClient().auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo: authRedirectUrl() },
      })
      if (error) throw error
      setSeconds(60)
      setFeedback(lang === 'es'
        ? 'Reenvío solicitado. Revisa tu bandeja de entrada y spam; si llega un nuevo correo, usa su enlace.'
        : 'Resend requested. Check your inbox and spam; if a new email arrives, use its link.')
    } catch (error) {
      // Supabase may reject repeated requests for a short security cooldown.
      const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : ''
      if (code === 'over_email_send_rate_limit') setSeconds(90)
      setFailed(true)
      setFeedback(getAuthError(error, lang === 'es'
        ? 'No pudimos solicitar el correo. Inténtalo de nuevo o contacta a soporte.'
        : 'We could not request the email. Try again or contact support.'))
    } finally {
      setBusy(false)
    }
  }

  const es = lang === 'es'
  const provider = email.trim().toLowerCase().split('@')[1] ?? ''
  const inboxLink = provider === 'gmail.com' || provider === 'googlemail.com'
    ? 'https://mail.google.com/mail/u/0/#all'
    : provider === 'outlook.com' || provider === 'hotmail.com' || provider === 'live.com'
      ? 'https://outlook.live.com/mail/0/'
      : null

  return (
    <section aria-label={es ? 'Ayuda para confirmar el correo' : 'Email confirmation help'}
      className="mt-5 rounded-xl border border-gold/35 bg-gold/[0.065] p-4 sm:p-5">
      <p className="text-sm font-semibold text-foreground">
        {es ? '¿No encontrás el email de BULLION?' : "Can't find the BULLION email?"}
      </p>
      <ol className="mt-3 space-y-2 text-sm leading-relaxed text-foreground/85">
        <li><span className="mr-2 font-bold text-gold">1.</span>
          {es ? 'Revisá Recibidos, Spam / Correo no deseado y Promociones.' : 'Check Inbox, Spam / Junk and Promotions.'}
        </li>
        <li><span className="mr-2 font-bold text-gold">2.</span>
          {es ? 'Buscá “BULLION” o “Confirm your email address” en todas las carpetas.' : 'Search for “BULLION” or “Confirm your email address” across all folders.'}
        </li>
        <li><span className="mr-2 font-bold text-gold">3.</span>
          {es ? 'Si aparece en Spam, marcá “No es spam” y usá el enlace de confirmación.' : 'If it is in Spam, mark it “Not spam” and use the confirmation link.'}
        </li>
      </ol>
      <p className="mt-3 break-all text-xs text-muted-foreground">
        {es ? 'Enviado al correo indicado:' : 'Sent to the email you entered:'} <strong className="text-foreground">{email}</strong>
      </p>
      {inboxLink ? <a href={inboxLink} target="_blank" rel="noopener noreferrer"
        className="mt-3 inline-flex items-center rounded-full border border-gold/40 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold/10">
        {es ? 'Abrir mi correo' : 'Open my email'} ↗
      </a> : null}
      <div className="mt-4 border-t border-white/10 pt-4">
        <p className="text-xs text-muted-foreground">
          {es ? 'Si después de unos minutos todavía no llegó, solicitá un nuevo enlace. Evitá reenviarlo varias veces seguidas.' :
            'If it does not arrive after a few minutes, request another link. Avoid repeated requests.'}
        </p>
        <button type="button" onClick={resend} disabled={busy || seconds > 0 || !isValidEmail(email.trim())}
          className="btn-ghost mt-3 rounded-full px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? (es ? 'Solicitando…' : 'Requesting…')
            : seconds > 0 ? (es ? 'Podés reenviar en ' : 'Resend available in ') + seconds + 's'
            : (es ? 'Reenviar correo de confirmación' : 'Resend confirmation email')}
        </button>
        {feedback ? <p role={failed ? 'alert' : 'status'} className="mt-3 text-sm text-foreground">{feedback}</p> : null}
      </div>
    </section>
  )
}
