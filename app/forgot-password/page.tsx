'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { createClient, getAuthError, isValidEmail } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isValidEmail(email)) { setError('Ingresá un correo electrónico válido.'); return }
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
    })
    setLoading(false)
    if (authError) { setError(getAuthError(authError, 'No se pudo enviar el correo. Intentá nuevamente.')); return }
    setSent(true)
  }
  return (
    <main className="pub hero-glow flex min-h-screen items-center justify-center px-5 py-16">
      <div className="card-premium card-static w-full max-w-md rounded-2xl p-8 sm:p-10">
        <Link href="/" className="eyebrow">BULLION</Link>
        <h1 className="font-display mt-5 text-3xl font-bold">Recuperar contraseña</h1>
        {sent ? (
          <div role="status" className="mt-5 space-y-5 text-sm text-muted-foreground">
            <p>Si existe una cuenta asociada a ese correo, recibirás un enlace para restablecer tu contraseña. Si no aparece en Recibidos, revisá Spam / Correo no deseado y Promociones. Buscá “BULLION” y, si está en Spam, marcá “No es spam”.</p>
            <Link href="/login" className="inline-block font-medium text-gold hover:underline">Volver a iniciar sesión</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-5">
            <p className="text-sm text-muted-foreground">Te enviaremos un enlace seguro para elegir una contraseña nueva.</p>
            <label className="block text-sm font-medium">Correo electrónico
              <input className="auth-input mt-2" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
            </label>
            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            <button disabled={loading} className="btn-gold w-full rounded-full px-6 py-3 font-semibold disabled:opacity-60">{loading ? 'Enviando...' : 'Enviar enlace de recuperación'}</button>
            <Link href="/login" className="block text-center text-sm text-gold hover:underline">Volver al inicio de sesión</Link>
          </form>
        )}
      </div>
    </main>
  )
}
