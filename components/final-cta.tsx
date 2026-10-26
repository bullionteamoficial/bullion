'use client'

import { OfficialText } from '@/components/official-badge'
import { CtaLink } from '@/components/cta-link'
import { WhatsAppButton } from '@/components/contact-buttons'
import { useLanguage } from '@/components/language-provider'
import { Container } from '@/components/section-heading'
import { TELEGRAM_URL } from '@/lib/content'

export function FinalCta({ location = 'final' }: { location?: string }) {
  const { t } = useLanguage()
  return (
    <section className="section-rule hero-glow py-20 sm:py-24" aria-labelledby="final-title">
      <Container className="text-center">
        <h2 id="final-title" className="font-display mx-auto max-w-2xl text-3xl font-bold leading-tight text-foreground text-balance sm:text-4xl">
          <OfficialText>{t.final.title}</OfficialText>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty"><OfficialText>{t.final.text}</OfficialText></p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <CtaLink href="/register" event="cta_create_account" location={location}>
            {t.cta.createAccount}
          </CtaLink>
          <WhatsAppButton location={location} />
          <CtaLink href={TELEGRAM_URL} external event="cta_telegram" location={location} variant="ghost">
            <OfficialText focusable={false}>{t.cta.talk}</OfficialText>
          </CtaLink>
        </div>
      </Container>
    </section>
  )
}
