import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

// Per-request nonce allows Next.js hydration while denying unapproved scripts.
// CSP is applied to document requests, not static assets or the Supabase API.
export async function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID())
  const supabaseOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin
  const isDev = process.env.NODE_ENV !== 'production'
  const posthogEnabled = process.env.NEXT_PUBLIC_BULLION_POSTHOG_ENABLED === 'true' &&
    /^phc_[A-Za-z0-9_-]+$/.test(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ?? '')
  const posthogRegion = process.env.NEXT_PUBLIC_POSTHOG_REGION === 'eu' ? 'eu' : 'us'
  const posthogConnect = posthogEnabled ? ` https://${posthogRegion}.i.posthog.com` : ''
  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''} https://va.vercel-scripts.com${posthogConnect}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self' ${supabaseOrigin} https://vitals.vercel-insights.com https://va.vercel-scripts.com`,
    "frame-src 'none'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "upgrade-insecure-requests",
  ].join('; ')

  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('Content-Security-Policy', csp)
  const response = await updateSession(request, headers)
  response.headers.set('Content-Security-Policy', csp)
  return response
}

export const config = {
  matcher: [
    {
      source: '/((?!api/|_next/static|_next/image|favicon.ico|manifest\\.webmanifest|offline\\.html|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff|woff2|css|js)$).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
