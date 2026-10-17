'use client'

import { FormEvent, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient, getAuthError, isValidPassword } from '@/lib/supabase/client'

export default function UpdatePasswordPage() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [checking, setChecking] = useState(true)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const supabase = createClient()
    let active = true
    supabase.auth.getUser().then(({ data: { user } }) => { if (active) { setReady(Boolean(user)); setChecking(false) } }).catch(() => { if (active) { setReady(false); setChecking(false) } })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) { setReady(Boolean(session?.user)); setChecking(false) }
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isValidPassword(password)) { setError('La contraseña debe tener al menos 8 caracteres.'); return }
    if (password !== confirm) { setError('Las contraseñas no coinciden.'); return }
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { data: { user }, error: sessionError } = await supabase.auth.getUser()
    if (sessionError || !user) {
      setLoading(false)
      setReady(false)
      setError('El enlace expiró o no es válido. Solicitá uno nuevo.')
      return
    }
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (updateError) { setError(getAuthError(updateError, 'No se pudo actualizar la contraseña.')); return }
    await supabase.auth.signOut()
    setDone(true)
    router.refresh()
  }
  return (
    <main className="pub hero-glow flex min-h-screen items-center justify-center px-5 py-16">
      <div className="card-premium card-static w-full max-w-md rounded-2xl p-8 sm:p-10">
        <Link href="/" className="eyebrow">BULLION</Link>
        <h1 className="font-display mt-5 text-3xl font-bold">Nueva contraseña</h1>
        {done ? (
          <div role="status" className="mt-5 space-y-5 text-sm text-muted-foreground">
            <p>Contraseña actualizada correctamente. Iniciá sesión con tu nueva contraseña.</p>
            <Link href="/login" className="font-medium text-gold hover:underline">Iniciar sesión</Link>
          </div>
        ) : checking ? (
          <p role="status" className="mt-5 text-sm text-muted-foreground">Verificando enlace de recuperación...</p>
        ) : !ready ? (
          <div className="mt-5 space-y-4 text-sm text-muted-foreground">
            <p>El enlace de recuperación no es válido o expiró. Solicitá uno nuevo.</p>
            <Link href="/forgot-password" className="font-medium text-gold hover:underline">Solicitar otro enlace</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-5">
            <label className="block text-sm font-medium">Nueva contraseña
              <input className="auth-input mt-2" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} />
            </label>
            <label className="block text-sm font-medium">Confirmar contraseña
              <input className="auth-input mt-2" type="password" autoComplete="new-password" required minLength={8} value={confirm} onChange={e => setConfirm(e.target.value)} />
            </label>
            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            <button disabled={loading} className="btn-gold w-full rounded-full px-6 py-3 font-semibold disabled:opacity-60">{loading ? 'Guardando...' : 'Guardar nueva contraseña'}</button>
          </form>
        )}
      </div>
    </main>
  )
}
