import type { Metadata } from 'next'
import { HomeMoreDetails } from '@/components/home-more-details'
import { Configurator } from '@/components/configurator'
import { DeferredDashboardPreview } from '@/components/deferred-dashboard-preview'
import { FinalCta } from '@/components/final-cta'
import { TelegramCommunity } from '@/components/telegram-community'
import { Hero } from '@/components/hero'
import { ValueMarquee } from '@/components/value-marquee'
import { TrustProof, AuthorityBlock } from '@/components/trust-proof'
import { SITE_URL } from '@/lib/site'
import { LiveProof } from '@/components/live-proof'

export const metadata: Metadata = {
  alternates: { canonical: '/', languages: { es: '/es', en: '/en', 'x-default': '/en' } },
  title: 'Cómo minar Bitcoin desde el móvil | Bullion',
  description: 'Cloud mining barato desde 49$: mina Bitcoin sin hardware, paga con cripto o tarjeta y recibe soporte directo.',
}

export default function Page() {
  return (
    <>
      <Hero />
      <LiveProof />
      <ValueMarquee />
      <Configurator location="home-configurator" />
      <DeferredDashboardPreview />
      <HomeMoreDetails />
      <TrustProof />
      <AuthorityBlock />
      <TelegramCommunity />
      <FinalCta />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([
        { '@context': 'https://schema.org', '@type': 'Organization', name: 'Bullion', url: SITE_URL, email: 'support@bullionmining.app', sameAs: ['https://t.me/bullionteam'] },
        { '@context': 'https://schema.org', '@type': 'Product', name: 'Bullion Cloud Mining License', brand: { '@type': 'Brand', name: 'Bullion' }, offers: { '@type': 'Offer', price: '49', priceCurrency: 'USD', url: `${SITE_URL}/register`, availability: 'https://schema.org/InStock' } },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
          { '@type': 'Question', name: '¿Cuál es el retiro mínimo?', acceptedAnswer: { '@type': 'Answer', text: 'El retiro mínimo es bajo y se muestra en tu panel antes de retirar.' } },
          { '@type': 'Question', name: '¿Cuándo pagan?', acceptedAnswer: { '@type': 'Answer', text: 'Los pagos se procesan en un máximo de 24 horas.' } },
          { '@type': 'Question', name: '¿Hay permanencia?', acceptedAnswer: { '@type': 'Answer', text: 'No. Puedes cancelar cuando quieras.' } },
        ] },
      ]) }} />
    </>
  )
}
