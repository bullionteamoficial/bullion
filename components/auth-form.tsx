'use client'

import { EmailConfirmationHelp } from '@/components/email-confirmation-help'
import { OfficialText } from '@/components/official-badge'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { ArrowRight, Check, LoaderCircle, LockKeyhole, MailCheck, Sparkles } from 'lucide-react'
import { TelegramButton, WhatsAppButton } from '@/components/contact-buttons'
import { useLanguage } from '@/components/language-provider'
import { BullionWordmark, LanguageToggle } from '@/components/navbar'
import { SelectionSummary } from '@/components/selection-summary'
import { SiteEffects } from '@/components/site-effects'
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
  const strength = Math.min(4, (password.length >= 8 ? 1 : 0) + (password.length >= 12 ? 1 : 0) + (/[A-Z]/.test(password) && /[a-z]/.test(password) ? 1 : 0) + (/[0-9\W]/.test(password) ? 1 : 0))
  return (
    <div className="pub auth-stage relative isolate overflow-hidden">
      <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[34rem] rounded-full bg-gold/[0.07] blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 bottom-0 -z-10 size-[26rem] rounded-full bg-gold/[0.04] blur-[110px]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-52 top-1/2 -z-10 hidden size-[40rem] -translate-y-1/2 rounded-full border border-gold/10 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-1/2 -z-10 hidden size-[30rem] -translate-y-1/2 rounded-full border border-dashed border-gold/[0.14] lg:block"
      />

      <header className="relative z-10 mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="BULLION" className="inline-flex min-h-11 items-center">
          <BullionWordmark />
        </Link>
        <div className="flex items-center gap-3">
          <LanguageToggle />
        </div>
      </header>

      <main className="relative z-10 mx-auto grid max-w-6xl gap-6 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-stretch lg:pt-10">
        {sentTo ? (
          <div className="glass-panel relative order-1 overflow-hidden rounded-[1.9rem] p-7 sm:p-10 lg:col-span-2">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-gold/10 blur-3xl" />
            <span className="flex size-12 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-gold">
              <MailCheck className="size-6" aria-hidden="true" />
            </span>
            <h1 className="font-display mt-6 text-3xl font-bold text-foreground sm:text-4xl">{a.success.title}</h1>
            <p role="status" className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              {a.success.text} <span className="break-all font-medium text-foreground">{sentTo}</span>.
            </p>
            <h2 className="font-display mt-8 text-sm font-semibold text-foreground">{a.success.stepsTitle}</h2>
            <ol className="mt-3 grid max-w-2xl gap-3 sm:grid-cols-2">
              {a.success.steps.map((step, i) => (
                <li key={step} className="flex gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-sm leading-relaxed text-foreground/85">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-xs font-bold text-gold">
                    {i + 1}
                  </span>
                  <OfficialText>{step}</OfficialText>
                </li>
              ))}
            </ol>
            <div className="max-w-2xl">
              <EmailConfirmationHelp email={sentTo} lang={lang} initialCooldownSeconds={60} />
            </div>
            <button type="button" onClick={() => setSentTo('')} className="mt-3 min-h-11 text-sm text-gold hover:underline">
              {lang === 'es' ? 'Corregir correo' : 'Correct email'}
            </button>
            <div className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
              <Link href="/login" className="btn-gold inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
                {a.success.login}
              </Link>
              <WhatsAppButton href={whatsAppFor({ lang, selection, email: sentTo })} location="register-success" label="WhatsApp" className="flex-1" />
              <TelegramButton href={telegramFor({ lang, selection, email: sentTo })} message={buildContactMessage({ lang, selection, email: sentTo })} location="register-success" label="Telegram" className="flex-1" />
            </div>
          </div>
        ) : (
          <div className="relative order-1 rounded-[1.9rem] bg-[linear-gradient(160deg,rgba(214,175,98,0.38),rgba(255,255,255,0.06)_36%,rgba(214,175,98,0.14))] p-[1px] shadow-[0_40px_100px_-56px_rgb(214_175_98_/_0.5)]">
            <div className="glass-panel relative h-full overflow-hidden rounded-[calc(1.9rem-1px)] p-7 sm:p-10">
              <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-x-0 top-0 h-48 opacity-40" />
              <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-gold/10 blur-3xl" />
              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.06] px-3 py-1.5">
                    <span className="pulse-dot" aria-hidden="true" />
                    {isLogin ? a.loginEyebrow : a.registerEyebrow}
                  </p>
                  <span className="grid size-10 place-items-center rounded-2xl border border-gold/25 bg-gold/[0.07] text-gold">
                    {isLogin ? <LockKeyhole className="size-[1.1rem]" aria-hidden="true" /> : <Sparkles className="size-[1.1rem]" aria-hidden="true" />}
                  </span>
                </div>
                <h1 className="font-display mt-5 text-[2rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-[2.35rem]">
                  {isLogin ? a.loginTitle : a.registerTitle}
                </h1>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{isLogin ? a.loginText : a.registerText}</p>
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
                  {!isLogin && password.length > 0 && (
                    <div aria-hidden="true" className="flex gap-1.5 pt-0.5">
                      {[0, 1, 2, 3].map((index) => (
                        <span
                          key={index}
                          className={`strength-seg ${index < strength ? 'is-on' : ''}`}
                          style={index < strength ? { background: strength >= 3 ? 'linear-gradient(90deg,#d6af62,#f7e7b6)' : 'rgba(214,175,98,0.55)', boxShadow: strength >= 3 ? '0 0 8px rgba(214,175,98,0.4)' : 'none' } : undefined}
                        />
                      ))}
                    </div>
                  )}
                  {isLogin && (
                    <div className="text-right">
                      <Link href="/forgot-password" className="inline-flex min-h-11 items-center text-sm font-medium text-gold hover:underline">
                        {lang === 'es' ? '¿Olvidaste tu contraseña?' : 'Forgot your password?'}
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
                    <label className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.018] p-3 text-xs leading-relaxed text-muted-foreground">
                      <input type="checkbox" className="mt-0.5 accent-[#d6af62]" checked={marketingOptIn} onChange={e => setMarketingOptIn(e.target.checked)} />
                      <span>{lang === 'es' ? 'Quiero recibir por email recordatorios opcionales sobre mi licencia y asistencia comercial. Puedo darme de baja en cualquier momento.' : 'I want to receive optional license reminders and sales assistance by email. I can unsubscribe at any time.'}</span>
                    </label>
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
                    className="btn-gold flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={loading}
                  >
                    {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />}
                    {isLogin ? a.loginTitle : a.registerTitle}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-muted-foreground">
                  {isLogin ? a.noAccount : a.haveAccount}{' '}
                  <Link className="inline-flex min-h-11 items-center font-medium text-gold hover:underline" href={isLogin ? '/register' : '/login'}>
                    {isLogin ? a.registerTitle : a.loginTitle}
                  </Link>
                </p>
                <div className="mt-2 flex justify-center border-t border-white/[0.06] pt-2">
                  <Link className="inline-flex min-h-11 items-center justify-center text-center text-sm text-muted-foreground transition-colors hover:text-foreground" href="/">
                    {a.back}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        <aside className="glass-panel relative order-2 flex flex-col overflow-hidden rounded-[1.9rem] p-7 sm:p-10" aria-labelledby="auth-panel-title">
          <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 opacity-35" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full border border-gold/12 [animation:pub-orbit-spin_70s_linear_infinite]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full border border-dashed border-gold/15 [animation:pub-orbit-spin_48s_linear_infinite_reverse]"
          />
          <div className="relative flex h-full flex-col">
            <p className="eyebrow inline-flex items-center gap-2">
              <span aria-hidden="true" className="size-1 rotate-45 bg-gold" />
              {isLogin ? (lang === 'es' ? 'Acceso a tu cuenta' : 'Account access') : a.panelEyebrow}
            </p>
            <h2 id="auth-panel-title" className="font-display mt-4 max-w-sm text-balance text-2xl font-bold tracking-tight text-foreground sm:text-[1.7rem]">
              {isLogin ? (lang === 'es' ? 'Tu Dashboard y tu selección, en un solo lugar.' : 'Your Dashboard and selection, in one place.') : a.panelTitle}
            </h2>
            {!isLogin ? (
              <ul className="mt-6 space-y-4">
                {a.panelPoints.map((point, i) => (
                  <li key={point} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 font-mono text-[0.55rem] font-semibold text-gold">
                      {i + 1}
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm leading-relaxed text-muted-foreground">
                <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                {lang === 'es'
                  ? 'Ingresá con el correo y la contraseña que usaste al crear tu cuenta.'
                  : 'Sign in with the email and password you used to create your account.'}
              </div>
            )}

            <div className="mt-7 rounded-2xl border border-gold/25 bg-[linear-gradient(140deg,rgba(214,175,98,0.11),rgba(255,255,255,0.015)_60%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-sm font-semibold text-foreground">{a.panelSelection}</p>
                <span className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-gold/60">01</span>
              </div>
              {chosen ? (
                <div className="mt-4 rounded-xl border border-white/[0.07] bg-black/20 p-4">
                  <SelectionSummary selection={selection} showNote={false} />
                </div>
              ) : null}
              <Link href="/plans#configurator" className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-gold hover:text-gold-light">
                {chosen ? a.panelChange : a.panelChoose} <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="mt-7 flex flex-col gap-3">
              <Link href="/before-you-start" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gold hover:text-gold-light">
                {a.panelLink} <span aria-hidden="true">→</span>
              </Link>
              <WhatsAppButton
                href={whatsAppFor({ lang, selection: chosen ? selection : null })}
                location="register-panel"
              />
              <TelegramButton message={buildContactMessage({ lang, selection: chosen ? selection : null })} location="register-panel" label="Telegram" />
            </div>
          </div>
        </aside>
      </main>
      <SiteEffects />
    </div>
  )
}
