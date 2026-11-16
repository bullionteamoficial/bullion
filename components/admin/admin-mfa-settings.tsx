'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, ShieldCheck, LoaderCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase/client'

type Factor = { id: string; status?: string }
type EnrollDetails = { id: string; qr: string; secret: string }

/**
 * Supabase Auth JS can return the QR as a ready-made data URL.
 * Do not prepend another data: prefix to that URI: it breaks the image.
 * Older/raw SVG responses are supported without external QR services.
 */
export function totpQrImageSource(value: string): string | null {
  const qr = value.trim()
  if (qr.startsWith('data:image/svg+xml;') || qr.startsWith('data:image/svg+xml,')) return qr
  if (qr.startsWith('<svg') || qr.startsWith('<?xml')) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(qr)
  }
  return null
}

export function AdminMfaSettings() {
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [factor, setFactor] = useState<Factor | null>(null)
  const [enrollment, setEnrollment] = useState<EnrollDetails | null>(null)
  const [verified, setVerified] = useState(false)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let alive = true
    async function check() {
      try {
        const [factors, assurance] = await Promise.all([
          supabase.auth.mfa.listFactors(),
          supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
        ])
        if (!alive) return
        if (factors.error || assurance.error) {
          setMessage('No se pudo comprobar la seguridad. Recargá la página e intentá nuevamente.')
          return
        }
        const verifiedFactor = factors.data.totp.find(item => item.status === 'verified')
        setFactor(verifiedFactor ?? null)
        setVerified(assurance.data.currentLevel === 'aal2')
      } catch {
        if (alive) setMessage('No se pudo conectar con autenticación. Intentá nuevamente.')
      } finally {
        if (alive) setLoading(false)
      }
    }
    void check()
    return () => { alive = false }
  }, [])

  async function enroll() {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      // A previous QR attempt can leave an unverified factor with this name.
      // Replace only that unfinished factor, never an already-verified factor.
      const factors = await supabase.auth.mfa.listFactors()
      if (factors.error || !factors.data) {
        setMessage('No se pudo consultar los autenticadores. Volvé a intentar.')
        return
      }
      const pending = factors.data.all.find(item =>
        item.factor_type === 'totp' && item.status === 'unverified' && item.friendly_name === 'BULLION Admin'
      )
      if (pending) {
        const cleanup = await supabase.auth.mfa.unenroll({ factorId: pending.id })
        if (cleanup.error) {
          setMessage('Hay una configuración pendiente que no se pudo reiniciar. Recargá la página e intentá nuevamente.')
          return
        }
      }
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'BULLION Admin',
      })
      if (error || !data?.totp) {
        setMessage(
          error?.code === 'mfa_factor_name_conflict'
            ? 'Existe una configuración pendiente. Recargá la página e intentá nuevamente.'
            : 'No se pudo iniciar la configuración del autenticador. Intentá nuevamente.'
        )
        return
      }
      setEnrollment({
        id: data.id,
        qr: totpQrImageSource(data.totp.qr_code) ?? '',
        secret: data.totp.secret,
      })
    } catch {
      setMessage('Falló la conexión. Intentá de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  async function confirm(factorId: string) {
    if (busy || !/^\d{6}$/.test(code)) {
      setMessage('Ingresá el código de 6 dígitos que aparece en tu aplicación.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId })
      if (challenge.error || !challenge.data) {
        setMessage('No se pudo generar el desafío de seguridad. Intentá otra vez.')
        return
      }
      const result = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.data.id,
        code,
      })
      if (result.error) {
        setMessage('El código no coincide o venció. Usá el más reciente.')
        return
      }
      setVerified(true)
      setFactor({ id: factorId, status: 'verified' })
      setEnrollment(null)
      setCode('')
      // Refresh the authenticated Server Components using the new AAL2 session.
      window.location.assign('/admin')
    } catch {
      setMessage('No se pudo verificar el código. Intentá nuevamente.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card-premium mt-6 rounded-2xl p-5 sm:p-7" aria-label="Doble factor del administrador">
      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Verificando seguridad...
        </div>
      ) : verified ? (
        <div className="space-y-4">
          <CheckCircle2 className="size-9 text-emerald-300" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold">Acceso protegido</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Tu sesión ya verificó el segundo factor. A partir de ahora, el administrador lo
            exigirá en los próximos inicios de sesión.
          </p>
          <Link href="/admin" className="btn-gold inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold">
            Entrar al administrador
          </Link>
        </div>
      ) : factor ? (
        <div className="space-y-4">
          <ShieldCheck className="size-8 text-gold" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold">Confirmá tu identidad</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Abrí la aplicación autenticadora que vinculaste a BULLION e ingresá su código.
            No compartas ese código con nadie.
          </p>
          <form onSubmit={event => { event.preventDefault(); void confirm(factor.id) }} className="space-y-3">
            <label htmlFor="admin-mfa-code" className="block text-sm font-semibold">Código de autenticación</label>
            <input id="admin-mfa-code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}"
              maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="auth-input w-full" placeholder="000000" required />
            <button className="btn-gold min-h-11 rounded-full px-5 text-sm font-semibold disabled:opacity-60" disabled={busy || code.length !== 6}>
              {busy ? 'Verificando...' : 'Verificar y continuar'}
            </button>
          </form>
        </div>
      ) : enrollment ? (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold">Vincular autenticador</h2>
          <p className="text-sm text-muted-foreground">
            Escaneá este QR desde Google Authenticator, Microsoft Authenticator o una app TOTP.
            Luego ingresá el código de seis dígitos.
          </p>
          {/* QR contains the TOTP secret and must remain visible only in this authenticated client view. */}
          {enrollment.qr ? (
            <img src={enrollment.qr} width={190} height={190} alt="Código QR privado para vincular el segundo factor" className="rounded-lg bg-white p-2" />
          ) : (
            <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
              El QR no se pudo mostrar. Usá la clave manual de abajo para vincular tu autenticador.
            </p>
          )}
          <details className="text-xs text-muted-foreground">
            <summary className="cursor-pointer">No puedo escanear: ver clave manual</summary>
            <code className="mt-2 block break-all rounded-lg border border-white/10 bg-black/30 p-3 select-all">{enrollment.secret}</code>
          </details>
          <form onSubmit={event => { event.preventDefault(); void confirm(enrollment.id) }} className="space-y-3">
            <label htmlFor="admin-mfa-enroll-code" className="block text-sm font-semibold">Código de la aplicación</label>
            <input id="admin-mfa-enroll-code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}"
              maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="auth-input w-full" placeholder="000000" required />
            <button className="btn-gold min-h-11 rounded-full px-5 text-sm font-semibold disabled:opacity-60" disabled={busy || code.length !== 6}>
              {busy ? 'Activando...' : 'Verificar y activar'}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          <ShieldCheck className="size-9 text-gold" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold">Activar doble factor</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Actualmente no tenés un autenticador verificado para BULLION. Al activarlo,
            nadie podrá entrar al administrador solamente con tu contraseña.
            Conservá acceso a tu aplicación autenticadora para no perder la cuenta.
          </p>
          <button type="button" onClick={() => void enroll()} disabled={busy}
            className="btn-gold min-h-11 rounded-full px-5 text-sm font-semibold disabled:opacity-60">
            {busy ? 'Preparando...' : 'Configurar autenticador'}
          </button>
        </div>
      )}
      {message && <p role="alert" className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">{message}</p>}
    </section>
  )
}
