import type { Metadata } from 'next'
import { HomeMoreDetails } from '@/components/home-more-details'
import { Configurator } from '@/components/configurator'
import { DeferredDashboardPreview } from '@/components/deferred-dashboard-preview'
import { FinalCta } from '@/components/final-cta'
import { Hero } from '@/components/hero'
import { TrustProof, AuthorityBlock } from '@/components/trust-proof'
import { SITE_URL } from '@/lib/site'
import { LiveProof } from '@/components/live-proof'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  const es = lang === 'es'
  return {
    title: es ? 'Minería cloud barata desde 49$ | Bullion' : 'Affordable cloud mining from $49 | Bullion',
    description: es ? 'Empieza a minar Bitcoin sin hardware. Licencia cloud desde 49$, pagos con NOWPayments y soporte directo.' : 'Start mining Bitcoin without hardware. Cloud license from $49, NOWPayments checkout and direct support.',
    alternates: { canonical: `/${lang}`, languages: { es: '/es', en: '/en', 'x-default': '/en' } },
  }
}

export default function LocaleHome() {
  return (
    <>
      <Hero /><LiveProof /><Configurator location="locale-configurator" /><DeferredDashboardPreview />
      <HomeMoreDetails /><TrustProof /><AuthorityBlock /><FinalCta location="locale-home" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org', '@type': 'Organization', name: 'Bullion', url: SITE_URL,
        email: 'support@bullionmining.app', sameAs: ['https://t.me/bullionteam'],
      }) }} />
    </>
  )
}
