import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}

export const supabase = createClient()

export function authRedirectUrl() {
  return process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`
}

export function authMessage(message: string, fallback: string) {
  const normalized = message.toLowerCase()
  if (normalized.includes('invalid login credentials') || normalized.includes('invalid email or password') || normalized.includes('user not found')) return 'Invalid email or password.'
  if (normalized.includes('email not confirmed')) return 'Please confirm your email before signing in.'
  if (normalized.includes('password') && (normalized.includes('weak') || normalized.includes('at least'))) return 'Your password is too weak. Use at least 8 characters.'
  if (normalized.includes('already registered') || normalized.includes('already exists')) return 'An account with this email already exists.'
  if (normalized.includes('rate limit') || normalized.includes('too many')) return 'Too many attempts. Please try again later.'
  if (normalized.includes('invalid email')) return 'Enter a valid email address.'
  return fallback
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidPassword(password: string) {
  return password.length >= 8
}

export function getAuthError(error: unknown, fallback: string) {
  return authMessage(error instanceof Error ? error.message : '', fallback)
} 
