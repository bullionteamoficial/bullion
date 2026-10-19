'use client'

import { OfficialText } from '@/components/official-badge'
import { Info } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'
import { TELEGRAM_URL } from '@/lib/content'

export function StepList({ details }: { details?: readonly string[] }) {
  const { t } = useLanguage()
  const steps = t.start.steps

  return (
    <ol className={details ? 'space-y-4' : 'grid gap-4 md:grid-cols-5'}>
      {steps.map((step, i) => (
        <li key={step.title}>
          <Reveal delay={i * 60} className="h-full">
            <div
              className={`card-premium h-full rounded-2xl p-6 ${details ? 'flex gap-5 sm:gap-6' : ''}`}
            >
              <span className="font-display flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-sm font-bold text-gold">
                {i + 1}
              </span>
              <div className={details ? '' : 'mt-5'}>
                <h3 className="font-display text-base font-semibold text-foreground"><OfficialText>{step.title}</OfficialText></h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground"><OfficialText>{details ? details[i] : step.text}</OfficialText></p>
              </div>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  )
}

export function ActivationNote() {
  const { t } = useLanguage()
  return (
    <p className="flex items-start gap-3 rounded-xl border border-gold/30 bg-gold/[0.06] p-4 text-sm leading-relaxed text-foreground/90">
      <Info className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
      <OfficialText>{t.start.note}</OfficialText>
    </p>
  )
}

export function StartSteps() {
  const { t } = useLanguage()
  const s = t.start

  return (
    <section id="start" className="section-rule py-20 sm:py-24" aria-labelledby="start-title">
      <Container>
        <SectionHeading eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle} />
        <div className="mt-12">
          <StepList />
        </div>
        <div className="mt-8 max-w-3xl">
          <ActivationNote />
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <CtaLink href="/register" event="cta_create_account" location="start-steps">
            {t.cta.createAccount}
          </CtaLink>
          <CtaLink href={TELEGRAM_URL} external event="cta_telegram" location="start-steps" variant="ghost">
            <OfficialText focusable={false}>{t.cta.talk}</OfficialText>
          </CtaLink>
        </div>
      </Container>
    </section>
  )
}
