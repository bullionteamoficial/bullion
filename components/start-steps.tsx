'use client'

import { OfficialText } from '@/components/official-badge'
import { Info, Send } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'
import { TELEGRAM_URL } from '@/lib/content'

export function StepList({ details }: { details?: readonly string[] }) {
  const { t } = useLanguage()
  const steps = t.start.steps

  if (details) {
    return (
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 left-[2.75rem] top-12 hidden w-px bg-gradient-to-b from-gold/55 via-gold/25 to-transparent sm:block"
        />
        <ol className="relative space-y-4 sm:space-y-5">
          {steps.slice(0, details.length).map((step, i) => (
            <li key={step.title} className="h-full">
              <Reveal delay={i * 60} className="h-full">
                <div
                  data-spotlight
                  className="surface-panel group relative flex gap-4 overflow-hidden rounded-3xl p-5 transition-[border-color,transform,box-shadow] duration-300 hover:border-gold/30 sm:gap-6 sm:p-6"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-gold/80 via-gold/30 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="step-node font-display relative z-10 grid size-12 shrink-0 place-items-center rounded-full border border-gold/45 bg-[#0d0d11] text-base font-bold text-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_28px_-6px_rgba(214,175,98,0.55)]"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 pt-1.5">
                    <h3 className="font-display text-base font-bold tracking-tight text-foreground transition-colors group-hover:text-gold-light sm:text-lg">
                      <OfficialText>{step.title}</OfficialText>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                      <OfficialText>{details[i]}</OfficialText>
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    )
  }

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[10%] right-[10%] top-[2.1rem] hidden h-px bg-gradient-to-r from-transparent via-gold/35 to-transparent md:block"
      />
      <ol className="relative grid gap-3.5 sm:grid-cols-2 md:grid-cols-5 md:gap-3">
        {steps.map((step, i) => (
          <li key={step.title} className="h-full">
            <Reveal delay={i * 60} className="h-full">
              <div
                data-spotlight
                className="card-premium group relative flex h-full flex-col rounded-3xl p-5 sm:p-6 md:p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="step-node font-display relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-gold/45 bg-[#0d0d11] text-sm font-bold text-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_24px_-6px_rgba(214,175,98,0.5)]"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-gold/25 to-transparent" />
                  <span aria-hidden="true" className="font-mono text-[0.52rem] uppercase tracking-[0.2em] text-white/25">
                    {String(i + 1)}/{String(steps.length).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-base font-bold tracking-tight text-foreground transition-colors group-hover:text-gold-light">
                  <OfficialText>{step.title}</OfficialText>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  <OfficialText>{step.text}</OfficialText>
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function ActivationNote() {
  const { t } = useLanguage()
  return (
    <p className="flex items-start gap-3 rounded-2xl border border-gold/25 bg-[linear-gradient(110deg,rgba(214,175,98,0.1),rgba(214,175,98,0.02))] p-4 text-sm leading-relaxed text-foreground/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:p-5">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-gold/30 bg-gold/10 text-gold">
        <Info className="size-4" aria-hidden="true" />
      </span>
      <OfficialText>{t.start.note}</OfficialText>
    </p>
  )
}

export function StartSteps() {
  const { t, lang } = useLanguage()
  const s = t.start

  return (
    <section id="start" className="section-rule relative overflow-hidden py-20 sm:py-28" aria-labelledby="start-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-16 size-[28rem] rounded-full bg-gold/[0.045] blur-[120px]"
      />
      <Container className="relative">
        <SectionHeading eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle} />
        <div className="mt-12">
          <StepList />
        </div>
        <div className="mt-7 max-w-3xl">
          <ActivationNote />
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <CtaLink href="/register" event="cta_create_account" location="start-steps" className="min-h-12 sm:px-7">
            {t.cta.createAccount}
          </CtaLink>
          <CtaLink href={TELEGRAM_URL} external event="cta_telegram" location="start-steps" variant="ghost" className="min-h-12 sm:px-6">
            <Send className="size-4 text-gold" aria-hidden="true" />
            <OfficialText focusable={false}>{t.cta.talk}</OfficialText>
          </CtaLink>
          <span className="hidden items-center gap-2 pl-2 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground/70 sm:inline-flex">
            <span aria-hidden="true" className="h-px w-8 bg-gold/30" />
            {lang === 'es' ? 'Acompañamiento directo' : 'Direct guidance'}
          </span>
        </div>
      </Container>
    </section>
  )
}
