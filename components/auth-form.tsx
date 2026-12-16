'use client'

import { EmailConfirmationHelp } from '@/components/email-confirmation-help'
import { OfficialText } from '@/components/official-badge'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { ArrowRight, Check, ChevronDown, LoaderCircle, MailCheck } from 'lucide-react'
import { TelegramButton, WhatsAppButton } from '@/components/contact-buttons'
import { useLanguage } from '@/components/language-provider'
import { BullionWordmark, LanguageToggle } from '@/components/navbar'
import { SelectionSummary } from '@/components/selection-summary'
import { buildContactMessage, telegramFor, whatsAppFor } from '@/lib/contact-message'
import { hasSelection, useSelection } from '@/lib/selection'
import { createClient, getAuthError, authRedirectUrl, isValidEmail, isValidPassword } from '@/lib/supabase/client'

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter()
  const supabase = createClient()
  const { t, lang } = useLanguage()
  const a = t.auth
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const [needsConfirmation, setNeedsConfirmation] = useState(false)
  const [marketingOptIn, setMarketingOptIn] = useState(false)
  const { selection } = useSelection()
  const chosen = hasSelection(selection) && selection.networks.length > 0
  const isPreview = process.env.NEXT_PUBLIC_BULLION_PREVIEW_MODE === 'true'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    setNeedsConfirmation(false)
    if (!isValidEmail(email)) return setError(a.errors.email)
    if (!isValidPassword(password)) return setError(a.errors.weak)
    if (mode === 'register' && password !== confirm) return setError(a.errors.mismatch)
    setLoading(true)
    let result
    if (mode === 'login') {
      result = await supabase.auth.signInWithPassword({ email, password })
    } else {
      result = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: authRedirectUrl(), data: { marketing_opt_in: marketingOptIn, marketing_opt_in_at: marketingOptIn ? new Date().toISOString() : null } } })
    }
    setLoading(false)
    if (result.error) {
      if (result.error.code === 'email_not_confirmed') setNeedsConfirmation(true)
      return setError(getAuthError(result.error, a.errors.generic))
    }
    if (mode === 'register' && !result.data.session) {
      setSentTo(email)
      return
    }
    router.replace('/dashboard')
    router.refresh()
  }

  const isLogin = mode === 'login'
  return (
    <div className="pub hero-glow min-h-screen">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="BULLION">
          <BullionWordmark />
        </Link>
        <LanguageToggle />
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[1fr_0.85fr] lg:items-stretch lg:pt-12">
        {sentTo ? (
          <div className="card-premium card-static order-1 rounded-2xl p-7 sm:p-10">
            <span className="flex size-12 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
              <MailCheck className="size-6" aria-hidden="true" />
            </span>
            <h1 className="font-display mt-6 text-3xl font-bold text-foreground">{a.success.title}</h1>
            <p role="status" className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {a.success.text} <span className="break-all font-medium text-foreground">{sentTo}</span>.
            </p>
            <h2 className="font-display mt-8 text-sm font-semibold text-foreground">{a.success.stepsTitle}</h2>
            <ol className="mt-3 space-y-3">
              {a.success.steps.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-xs font-bold text-gold">
                    {i + 1}
                  </span>
                  <OfficialText>{step}</OfficialText>
                </li>
              ))}
            </ol>
            <EmailConfirmationHelp email={sentTo} lang={lang} initialCooldownSeconds={60} />
            <button type="button" onClick={() => setSentTo('')} className="mt-3 text-sm text-gold hover:underline">
              {lang === 'es' ? 'Corregir correo' : 'Correct email'}
            </button>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className="btn-gold inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
                {a.success.login}
              </Link>
              <WhatsAppButton href={whatsAppFor({ lang, selection, email: sentTo })} location="register-success" label="WhatsApp" className="flex-1" />
              <TelegramButton href={telegramFor({ lang, selection, email: sentTo })} message={buildContactMessage({ lang, selection, email: sentTo })} location="register-success" label="Telegram" className="flex-1" />
            </div>
          </div>
        ) : (
        <div className="card-premium card-static order-1 rounded-2xl p-7 shadow-[0_30px_80px_-50px_rgb(214_175_98_/_0.35)] sm:p-10">
          <p className="eyebrow">{isLogin ? a.loginEyebrow : a.registerEyebrow}</p>
          <h1 className="font-display mt-4 text-3xl font-bold text-foreground">
            {isLogin ? a.loginTitle : a.registerTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{isLogin ? a.loginText : a.registerText}</p>
          {isPreview && (
            <div role="note" className="mt-5 rounded-xl border border-gold/35 bg-gold/[0.07] px-4 py-3 text-sm leading-relaxed text-foreground/85">
              <p className="font-semibold text-gold">{lang === 'es' ? 'Entorno de pruebas BULLION DEV' : 'BULLION DEV test environment'}</p>
              <p className="mt-1">{lang === 'es' ? 'Esta vista usa una base independiente. Tu contraseña de la web pública puede ser diferente.' : 'This preview uses a separate database. Your production password may be different.'}</p>
              {isLogin ? <Link href="/forgot-password" className="mt-2 inline-block font-semibold text-gold underline-offset-2 hover:underline">{lang === 'es' ? 'Recuperar acceso al entorno de pruebas →' : 'Reset preview account password →'}</Link> : null}
            </div>
          )}

          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            <label className="block text-sm font-medium text-foreground">
              {a.email}
              <input
                className="auth-input mt-2"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </label>
            <label className="block text-sm font-medium text-foreground">
              {a.password}
              <input
                className="auth-input mt-2"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                required
              />
            </label>
            {isLogin && (
              <div className="text-right">
                <Link href="/forgot-password" className="text-sm font-medium text-gold hover:underline">
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
            )}
            {!isLogin && (
              <label className="block text-sm font-medium text-foreground">
                {a.confirm}
                <input
                  className="auth-input mt-2"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </label>
            )}
            {!isLogin && (
              <div className="rounded-xl border border-gold/30 bg-gold/[0.05] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold tracking-wide text-gold">BULLION INSIDER</span>
                  <span className="text-xs text-muted-foreground">{lang === 'es' ? 'Gratis · Opcional' : 'Free · Optional'}</span>
                </div>
                <p className="mt-2 text-sm text-foreground">{lang === 'es' ? 'Enterate de las novedades, ofertas disponibles y consejos para usar BULLION.' : 'Stay informed about news, available offers and tips for using BULLION.'}</p>
                <label className="mt-3 flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-foreground">
                  <input type="checkbox" className="mt-0.5 shrink-0 accent-[#d6af62]" checked={marketingOptIn} onChange={e => setMarketingOptIn(e.target.checked)} />
                  <span>{lang === 'es' ? 'Quiero unirme a BULLION INSIDER y recibir novedades, promociones y seguimiento comercial por email.' : 'I want to join BULLION INSIDER and receive news, promotions and commercial follow-ups by email.'}</span>
                </label>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{lang === 'es' ? 'No afecta tu registro ni tu acceso. Podés darte de baja cuando quieras. Los correos necesarios para tu cuenta se envían igualmente.' : 'This does not affect registration or access. Unsubscribe anytime. Essential account emails are sent regardless.'}</p>
              </div>
            )}
            {error && (
              <p role="alert" className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </p>
            )}
            {isLogin && needsConfirmation ? <EmailConfirmationHelp email={email} lang={lang} /> : null}
            {notice && (
              <p role="status" className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
                {notice}
              </p>
            )}
            <button
              className="btn-gold flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading}
            >
              {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />}
              {isLogin ? a.loginTitle : a.registerTitle}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isLogin ? a.noAccount : a.haveAccount}{' '}
            <Link className="font-medium text-gold hover:underline" href={isLogin ? '/register' : '/login'}>
              {isLogin ? a.registerTitle : a.loginTitle}
            </Link>
          </p>
          <Link className="mt-4 block text-center text-sm text-muted-foreground hover:text-foreground" href="/">
            {a.back}
          </Link>
        </div>
        )}

        {!isLogin && (
          <aside className="order-2 rounded-2xl border border-white/[0.07] bg-surface/60 p-7 backdrop-blur sm:p-10" aria-labelledby="auth-panel-title">
            <p className="eyebrow">{a.panelEyebrow}</p>
            <h2 id="auth-panel-title" className="font-display mt-4 text-2xl font-bold text-foreground text-balance">
              {a.panelTitle}
            </h2>
            <ul className="mt-6 space-y-4">
              {a.panelPoints.map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                  <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-xl border border-gold/25 bg-gold/[0.05] p-5">
              <p className="font-display text-sm font-semibold text-foreground">{a.panelSelection}</p>
              {chosen ? (
                <div className="mt-4">
                  <SelectionSummary selection={selection} showNote={false} />
                </div>
              ) : null}
              <Link href="/plans#configurator" className="mt-4 inline-block text-sm font-medium text-gold hover:text-gold-light">
                {chosen ? a.panelChange : a.panelChoose} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <details className="group mt-5 border-t border-white/10">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm text-gold">
                {lang === 'es' ? 'Guía y soporte' : 'Guide and support'}
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="flex flex-col gap-3">
              <Link href="/before-you-start" className="text-sm font-medium text-gold hover:text-gold-light">
                {a.panelLink} <span aria-hidden="true">→</span>
              </Link>
              <WhatsAppButton
                href={whatsAppFor({ lang, selection: chosen ? selection : null })}
                location="register-panel"
              />
              <TelegramButton message={buildContactMessage({ lang, selection: chosen ? selection : null })} location="register-panel" label="Telegram" />
              </div>
            </details>
          </aside>
        )}
      </main>
    </div>
  )
}

