import { headers } from 'next/headers'
import { PublicAuthProvider } from '@/components/public-auth-provider'
import { Footer } from '@/components/footer'
import { MobileCtaBar } from '@/components/mobile-cta-bar'
import { Navbar } from '@/components/navbar'
import { SiteEffects } from '@/components/site-effects'
import { FloatingSupport } from '@/components/floating-support'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // Keep a request-bound render for per-request CSP nonces. No auth query on public routes.
  await headers()
  return (
    <PublicAuthProvider>
    <div className="pub min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
      <MobileCtaBar />
      <FloatingSupport />
      <SiteEffects />
    </div>
    </PublicAuthProvider>
  )
}
