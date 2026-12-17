import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import { Footer } from '@/components/footer'
import { MobileCtaBar } from '@/components/mobile-cta-bar'
import { Navbar } from '@/components/navbar'
import { SiteEffects } from '@/components/site-effects'
import { FloatingSupport } from '@/components/floating-support'
import { PublicAuthProvider } from '@/components/public-auth-provider'
import { LanguageProvider } from '@/components/language-provider'
import type { Lang } from '@/lib/content'

export function generateStaticParams() {
  return [{ lang: 'es' }, { lang: 'en' }]
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  await headers()
  const { lang } = await params
  if (lang !== 'es' && lang !== 'en') notFound()
  return (
    <LanguageProvider initialLang={lang as Lang}>
      <PublicAuthProvider>
        <div className="pub min-h-screen">
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
          <MobileCtaBar />
          <FloatingSupport />
          <SiteEffects />
        </div>
      </PublicAuthProvider>
    </LanguageProvider>
  )
}
