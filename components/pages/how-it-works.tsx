'use client'

import { OfficialText } from '@/components/official-badge'
import { Activity, Coins, Gauge, Layers3, Play, Settings } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, PageHeader, SectionHeading } from '@/components/section-heading'
import { ActivationNote, StepList } from '@/components/start-steps'
import { FinalCta } from '@/components/final-cta'
import { DashboardPreview } from '@/components/dashboard-preview'

const dashIcons = [Play, Activity, Coins, Settings]
const compareIcons = [Layers3, Gauge]

export function HowItWorksPage() {
  const { t } = useLanguage()
  const p = t.pages.how

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} chapter="01" />

      <section className="relative overflow-hidden py-16 sm:py-24" aria-label={p.title}>
        <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 top-0 h-72 opacity-25" />
        <Container className="relative max-w-4xl">
          <StepList details={p.details} />
          <div className="mt-6">
            <ActivationNote />
          </div>
        </Container>
      </section>

      <section className="section-rule relative overflow-hidden bg-surface/40 py-16 sm:py-24">
        <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 opacity-35" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-36 top-10 size-[26rem] rounded-full bg-gold/[0.05] blur-[120px]" />
        <Container className="relative">
          <SectionHeading eyebrow="Network · Power" title={p.compareTitle} subtitle={p.compareSubtitle} />
          <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-5">
            {[p.network, p.power].map((item, i) => {
              const Icon = compareIcons[i]
              return (
                <Reveal key={item.label} delay={i * 80} className="h-full">
                  <article
                    data-spotlight
                    className={`card-premium group relative h-full overflow-hidden rounded-3xl p-7 sm:p-8 ${
                      i === 0 ? 'md:border-gold/25' : ''
                    }`}
                  >
                    <span aria-hidden="true" className="num-ghost right-5 top-4 text-[4.6rem] opacity-70">0{i + 1}</span>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-[radial-gradient(circle,rgba(214,175,98,0.15),transparent_70%)]"
                    />
                    <div className="relative flex items-center justify-between gap-3">
                      <span className="icon-tile size-12">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="eyebrow relative mt-7">{item.label}</p>
                    <h3 className="font-display relative mt-2 text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-gold-light sm:text-[1.4rem]">{item.headline}</h3>
                    <p className="relative mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]"><OfficialText>{item.text}</OfficialText></p>
                    <span aria-hidden="true" className="relative mt-6 block h-px w-full bg-gradient-to-r from-gold/30 via-white/[0.06] to-transparent" />
                  </article>
                </Reveal>
              )
            })}
          </div>
        </Container>
      </section>

      <section className="section-rule relative overflow-hidden py-16 sm:py-24">
        <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 bottom-0 h-72 opacity-25" />
        <Container className="relative">
          <SectionHeading eyebrow="Dashboard" title={p.dashboardTitle} subtitle={p.dashboardSubtitle} />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {p.dashboardItems.map((item, i) => {
              const Icon = dashIcons[i]
              return (
                <li key={item.title}>
                  <Reveal delay={i * 60} className="h-full">
                    <article data-spotlight className="card-premium group relative flex h-full gap-4 overflow-hidden rounded-3xl p-6 sm:p-7">
                      <span className="icon-tile size-11">
                        <Icon className="size-[1.15rem]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-gold/55">0{i + 1}</p>
                        <h3 className="font-display mt-1 text-base font-bold tracking-tight text-foreground transition-colors group-hover:text-gold-light sm:text-lg">{item.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground"><OfficialText>{item.text}</OfficialText></p>
                      </div>
                    </article>
                  </Reveal>
                </li>
              )
            })}
          </ul>
          <p className="mt-6 flex max-w-3xl items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm leading-relaxed text-muted-foreground">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rotate-45 bg-gold/70" />
            <OfficialText>{p.dashboardNote}</OfficialText>
          </p>
        </Container>
      </section>

      <DashboardPreview />
      <FinalCta location="how-it-works" />
    </>
  )
}
