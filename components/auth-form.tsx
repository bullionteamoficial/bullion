'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { ArrowRight, Check, LoaderCircle, Send } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { BullionWordmark, LanguageToggle } from '@/components/navbar'
import { trackCta } from '@/lib/analytics'
import { TELEGRAM_URL } from '@/lib/content'
import { createClient, getAuthError, authRedirectUrl, isValidEmail, isValidPassword } from '@/lib/supabase/client'

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter()
  const supabase = createClient()
  const { t } = useLanguage()
  const a = t.auth
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!isValidEmail(email)) return setError(a.errors.email)
    if (!isValidPassword(password)) return setError(a.errors.weak)
    if (mode === 'register' && password !== confirm) return setError(a.errors.mismatch)
    setLoading(true)
    let result
    if (mode === 'login') {
      result = await supabase.auth.signInWithPassword({ email, password })
    } else {
      result = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: authRedirectUrl() } })
    }
    setLoading(false)
    if (result.error) return setError(getAuthError(result.error, a.errors.generic))
    if (mode === 'register' && !result.data.session) {
      setNotice(a.errors.created)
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
        <div className="card-premium order-1 rounded-2xl p-7 sm:p-10">
          <p className="eyebrow">{isLogin ? a.loginEyebrow : a.registerEyebrow}</p>
          <h1 className="font-display mt-4 text-3xl font-bold text-foreground">
            {isLogin ? a.loginTitle : a.registerTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{isLogin ? a.loginText : a.registerText}</p>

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
            {error && (
              <p role="alert" className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </p>
            )}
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

        {!isLogin && (
          <aside className="order-2 rounded-2xl border border-white/[0.08] bg-surface/60 p-7 sm:p-10" aria-labelledby="auth-panel-title">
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
            <div className="mt-8 flex flex-col gap-3">
              <Link href="/before-you-start" className="text-sm font-medium text-gold hover:text-gold-light">
                {a.panelLink} <span aria-hidden="true">→</span>
              </Link>
              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCta('cta_telegram', 'register-panel')}
                className="btn-ghost inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium"
              >
                <Send className="size-4" aria-hidden="true" />
                {a.panelTelegram}
              </a>
            </div>
          </aside>
        )}
      </main>
    </div>
  )
}
