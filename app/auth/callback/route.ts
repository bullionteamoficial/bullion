import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return '/dashboard'
  }

  // Keep post-auth navigation within this application, even with encoded separators.
  try {
    const decoded = decodeURIComponent(value)
    if (!decoded.startsWith('/') || decoded.startsWith('//') || decoded.includes('\\')) {
      return '/dashboard'
    }
  } catch {
    return '/dashboard'
  }

  return value
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const next = safeNextPath(url.searchParams.get('next'))
  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) {
      const destination = next === '/update-password' ? '/forgot-password?error=expired' : '/login?error=invalid-link'
      return NextResponse.redirect(new URL(destination, url.origin))
    }
  }
  if (!code && next === '/update-password') {
    return NextResponse.redirect(new URL('/forgot-password?error=expired', url.origin))
  }
  return NextResponse.redirect(new URL(next, url.origin))
}
