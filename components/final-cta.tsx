'use client'

import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Container } from '@/components/section-heading'
import { TELEGRAM_URL } from '@/lib/content'

export function FinalCta({ location = 'final' }: { location?: string }) {
  const { t } = useLanguage()
  return (
    <section className="section-rule hero-glow py-10 sm:py-24" aria-labelledby="final-title">
      <Container className="text-center">
        <h2 id="final-title" className="font-display mx-auto max-w-2xl text-2xl font-bold leading-tight text-foreground text-balance sm:text-4xl">
          {t.final.title}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty">{t.final.text}</p>
        <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
          <CtaLink href="/register" event="cta_create_account" location={location}>
            {t.cta.createAccount}
          </CtaLink>
          <CtaLink href={TELEGRAM_URL} external event="cta_telegram" location={location} variant="ghost">
            {t.cta.talk}
          </CtaLink>
        </div>
      </Container>
    </section>
  )
}
