'use client'

import { useEffect, useState } from 'react'
import { createClient, authRedirectUrl, getAuthError, isValidEmail } from '@/lib/supabase/client'

export function EmailConfirmationHelp({ email, lang }: { email: string; lang: 'es' | 'en' }) {
  const [busy, setBusy] = useState(false)
  const [seconds, setSeconds] = useState(0)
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
      setFailed(true)
      setFeedback(getAuthError(error, lang === 'es'
        ? 'No pudimos solicitar el correo. Inténtalo de nuevo o contacta a soporte.'
        : 'We could not request the email. Try again or contact support.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-gold/30 bg-gold/[0.05] p-4">
      <p className="text-sm text-foreground">
        {lang === 'es' ? 'Confirma tu correo para entrar: abre el mensaje de BULLION y pulsa el enlace de confirmación.' : 'Confirm your email to sign in: open the BULLION email and select the confirmation link.'}
      </p>
      <p className="mt-2 break-all text-xs text-muted-foreground">
        {email} · {lang === 'es' ? 'Revisa también spam. Si el correo está mal escrito, corrígelo antes de reenviar.' : 'Check spam too. If your email is misspelled, correct it before resending.'}
      </p>
      <button type="button" onClick={resend} disabled={busy || seconds > 0 || !isValidEmail(email.trim())}
        className="btn-ghost mt-3 rounded-full px-4 py-2 text-sm disabled:opacity-60">
        {busy ? (lang === 'es' ? 'Solicitando…' : 'Requesting…')
          : seconds > 0 ? (lang === 'es' ? 'Reenviar en ' : 'Resend in ') + seconds + 's'
          : (lang === 'es' ? 'Reenviar confirmación' : 'Resend confirmation')}
      </button>
      {feedback ? <p role={failed ? 'alert' : 'status'} className="mt-3 text-sm text-foreground">{feedback}</p> : null}
    </div>
  )
}
