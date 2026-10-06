'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { createClient, getAuthError, authRedirectUrl, isValidEmail, isValidPassword } from '@/lib/supabase/client'

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(''); setNotice('')
    if (!isValidEmail(email)) return setError('Enter a valid email address.')
    if (!isValidPassword(password)) return setError('Your password is too weak. Use at least 8 characters.')
    if (mode === 'register' && password !== confirm) return setError('Passwords do not match.')
    setLoading(true)
    let result
    if (mode === 'login') {
      result = await supabase.auth.signInWithPassword({ email, password })
    } else {
      result = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: authRedirectUrl() } })
      console.log('[v0] signup diagnostic', {
        hasUser: Boolean(result.data.user),
        hasSession: Boolean(result.data.session),
        errorMessage: result.error?.message ?? null,
        errorStatus: result.error?.status ?? null,
        errorCode: result.error?.code ?? null,
        supabaseHost: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').host,
        hasPublishableKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
      })
    }
    setLoading(false)
    if (result.error) return setError(getAuthError(result.error, 'Unable to complete authentication. Please try again.'))
    if (mode === 'register' && !result.data.session) {
      setNotice('Account created. Check your email to confirm your account before signing in.')
      return
    }
    router.replace('/dashboard')
    router.refresh()
  }

  const isLogin = mode === 'login'
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-20">
      <div className="card-premium w-full max-w-lg rounded-2xl p-8 sm:p-10">
        <p className="eyebrow">{isLogin ? 'Welcome back' : 'Join Bullion'}</p>
        <h1 className="font-display mt-4 text-3xl font-semibold text-foreground">{isLogin ? 'Login' : 'Create Account'}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{isLogin ? 'Access your Bullion dashboard.' : 'Create your Bullion account with email and password.'}</p>
        <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
          <label className="block text-sm text-foreground">Email<input className="auth-input mt-2" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></label>
          <label className="block text-sm text-foreground">Password<input className="auth-input mt-2" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={isLogin ? 'current-password' : 'new-password'} required /></label>
          {!isLogin && <label className="block text-sm text-foreground">Confirm password<input className="auth-input mt-2" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required /></label>}
          {error && <p role="alert" className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p>}
          {notice && <p role="status" className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{notice}</p>}
          <button className="btn-gold flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60" disabled={loading}>
            {loading ? <LoaderCircle className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}{isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">{isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}<Link className="text-gold hover:underline" href={isLogin ? '/register' : '/login'}>{isLogin ? 'Create Account' : 'Login'}</Link></p>
        <Link className="mt-4 block text-center text-sm text-muted-foreground hover:text-foreground" href="/">Back to home</Link>
      </div>
    </main>
  )
}
