'use client'

import { OfficialText } from '@/components/official-badge'
import { Activity, Coins, Play, Settings } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, PageHeader, SectionHeading } from '@/components/section-heading'
import { ActivationNote, StepList } from '@/components/start-steps'
import { FinalCta } from '@/components/final-cta'
import { DashboardPreview } from '@/components/dashboard-preview'

const dashIcons = [Play, Activity, Coins, Settings]

export function HowItWorksPage() {
  const { t } = useLanguage()
  const p = t.pages.how

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <section className="py-16 sm:py-20" aria-label={p.title}>
        <Container className="max-w-4xl">
          <StepList details={p.details} />
          <div className="mt-6">
            <ActivationNote />
          </div>
        </Container>
      </section>

      <section className="section-rule bg-surface/40 py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Network · Power" title={p.compareTitle} subtitle={p.compareSubtitle} />
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {[p.network, p.power].map((item, i) => (
              <Reveal key={item.label} delay={i * 80} className="h-full">
                <article className="card-premium h-full rounded-2xl p-7">
                  <p className="eyebrow">{item.label}</p>
                  <h3 className="font-display mt-3 text-xl font-bold text-foreground">{item.headline}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground"><OfficialText>{item.text}</OfficialText></p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-rule py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Dashboard" title={p.dashboardTitle} subtitle={p.dashboardSubtitle} />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {p.dashboardItems.map((item, i) => {
              const Icon = dashIcons[i]
              return (
                <li key={item.title}>
                  <Reveal delay={i * 60} className="h-full">
                    <article className="card-premium flex h-full gap-4 rounded-2xl p-6">
                      <Icon className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
                      <div>
                        <h3 className="font-display text-base font-semibold text-foreground">{item.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground"><OfficialText>{item.text}</OfficialText></p>
                      </div>
                    </article>
                  </Reveal>
                </li>
              )
            })}
          </ul>
          <p className="mt-6 text-sm text-muted-foreground"><OfficialText>{p.dashboardNote}</OfficialText></p>
        </Container>
      </section>

      <DashboardPreview />
      <FinalCta location="how-it-works" />
    </>
  )
}
