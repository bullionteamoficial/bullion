'use client'

import { OfficialText } from '@/components/official-badge'
import { Check, CreditCard, KeyRound, ListChecks, PackageCheck, TriangleAlert } from 'lucide-react'
import { FinalCta } from '@/components/final-cta'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, PageHeader, SectionHeading } from '@/components/section-heading'
import { ActivationNote, StepList } from '@/components/start-steps'
import { StatusBoard } from '@/components/status-board'

const cardIcons = [PackageCheck, ListChecks, KeyRound, CreditCard]
const cardSpans = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7']

function Bullets({ items, icon: Icon = Check }: { items: readonly string[]; icon?: typeof Check }) {
  return (
    <ul className="mt-4 space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
          <Icon className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
          <OfficialText>{item}</OfficialText>
        </li>
      ))}
    </ul>
  )
}

export function BeforeYouStartPage() {
  const { t } = useLanguage()
  const p = t.pages.before
  const cards = [
    { title: p.whatTitle, content: <Bullets items={p.what} /> },
    { title: p.requirementsTitle, content: <Bullets items={p.requirements} /> },
    {
      title: p.howTitle,
      content: <p className="mt-4 text-sm leading-relaxed text-muted-foreground"><OfficialText>{p.howText}</OfficialText></p>,
    },
    {
      title: p.paymentTitle,
      content: <p className="mt-4 text-sm leading-relaxed text-muted-foreground"><OfficialText>{p.paymentText}</OfficialText></p>,
    },
  ]

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} chapter="03" />

      <section className="relative overflow-hidden py-16 sm:py-24">
        <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 top-0 h-72 opacity-25" />
        <Container className="relative grid gap-4 lg:grid-cols-12 lg:gap-5">
          {cards.map((card, i) => {
            const Icon = cardIcons[i]
            return (
              <Reveal key={card.title} delay={i * 55} className={`h-full ${cardSpans[i]}`}>
                <article
                  data-spotlight
                  className="card-premium sheen-sweep group relative h-full overflow-hidden rounded-3xl p-7 sm:p-8"
                >
                  <span aria-hidden="true" className="sheen" />
                  <span aria-hidden="true" className="num-ghost right-5 top-4 text-[4.2rem] opacity-70">0{i + 1}</span>
                  <div className="relative flex items-center justify-between gap-3">
                    <span className="icon-tile size-12">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span aria-hidden="true" className="h-px w-16 bg-gradient-to-r from-gold/35 to-transparent" />
                  </div>
                  <h2 className="font-display relative mt-6 text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-gold-light sm:text-[1.3rem]">{card.title}</h2>
                  <div className="relative">{card.content}</div>
                </article>
              </Reveal>
            )
          })}
        </Container>
      </section>

      <section className="section-rule relative overflow-hidden bg-surface/40 py-16 sm:py-24">
        <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 opacity-35" />
        <Container className="relative max-w-4xl">
          <SectionHeading eyebrow={t.start.eyebrow} title={t.start.title} subtitle={t.start.subtitle} />
          <div className="mt-10">
            <StepList />
          </div>
          <div className="mt-6">
            <ActivationNote />
          </div>
        </Container>
      </section>

      <section className="section-rule relative overflow-hidden py-16 sm:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/4 size-[26rem] rounded-full bg-amber-300/[0.05] blur-[120px]" />
        <Container className="relative max-w-4xl">
          <div
            data-spotlight
            className="surface-panel relative overflow-hidden rounded-3xl border-amber-300/20 p-7 sm:p-9"
          >
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-amber-300/75 via-amber-300/25 to-transparent" />
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-300/10 text-amber-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                <TriangleAlert className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-amber-200/70">
                  {t.nav.before}
                </p>
                <h2 className="font-display mt-0.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">{p.risksTitle}</h2>
              </div>
            </div>
            <Bullets items={p.risks} icon={TriangleAlert} />
          </div>
        </Container>
      </section>

      <StatusBoard />

      <FinalCta location="before-you-start" />
    </>
  )
}
