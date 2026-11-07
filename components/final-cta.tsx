'use client'

import { OfficialText } from '@/components/official-badge'
import { CtaLink } from '@/components/cta-link'
import { WhatsAppButton, TelegramButton } from '@/components/contact-buttons'
import { useLanguage } from '@/components/language-provider'
import { pricingCopy } from '@/lib/pricing-copy'
import { Container } from '@/components/section-heading'
import { CryptoPaymentHelp } from '@/components/crypto-payment-help'

export function FinalCta({ location = 'final' }: { location?: string }) {
  const { t, lang } = useLanguage()
  const buyLabel = pricingCopy(lang).buyLicense
  return (
    <section className="section-rule hero-glow py-20 sm:py-24" aria-labelledby="final-title">
      <Container className="text-center">
        <h2 id="final-title" className="font-display mx-auto max-w-2xl text-3xl font-bold leading-tight text-foreground text-balance sm:text-4xl">
          <OfficialText>{t.final.title}</OfficialText>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty"><OfficialText>{t.final.text}</OfficialText></p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <CtaLink href="/plans#configurator" event="cta_buy_license" location={location} className="max-w-full text-center">
            {buyLabel}
          </CtaLink>
          <CtaLink href="/how-it-works" event="cta_how_it_works" location={location} variant="ghost">{lang === 'es' ? 'Cómo funciona' : 'How it works'}</CtaLink>
        </div>
        <div className="mx-auto mt-7 max-w-2xl text-left"><CryptoPaymentHelp location={location} compact /></div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
          <WhatsAppButton location={location} />
          <TelegramButton location={location} />
        </div>
      </Container>
    </section>
  )
}
