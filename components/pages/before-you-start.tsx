'use client'

import { OfficialText } from '@/components/official-badge'
import { Check, TriangleAlert } from 'lucide-react'
import { FinalCta } from '@/components/final-cta'
import { useLanguage } from '@/components/language-provider'
import { Container, PageHeader } from '@/components/section-heading'
import { ActivationNote, StepList } from '@/components/start-steps'
import { StatusBoard } from '@/components/status-board'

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

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <section className="py-16 sm:py-20">
        <Container className="grid gap-4 lg:grid-cols-2">
          <article className="card-premium rounded-2xl p-7">
            <h2 className="font-display text-xl font-bold text-foreground">{p.whatTitle}</h2>
            <Bullets items={p.what} />
          </article>
          <article className="card-premium rounded-2xl p-7">
            <h2 className="font-display text-xl font-bold text-foreground">{p.requirementsTitle}</h2>
            <Bullets items={p.requirements} />
          </article>
          <article className="card-premium rounded-2xl p-7">
            <h2 className="font-display text-xl font-bold text-foreground">{p.howTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground"><OfficialText>{p.howText}</OfficialText></p>
          </article>
          <article className="card-premium rounded-2xl p-7">
            <h2 className="font-display text-xl font-bold text-foreground">{p.paymentTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground"><OfficialText>{p.paymentText}</OfficialText></p>
          </article>
        </Container>
      </section>

      <section className="section-rule bg-surface/40 py-16 sm:py-20">
        <Container className="max-w-4xl">
          <h2 className="font-display mb-8 text-2xl font-bold text-foreground">{t.start.title}</h2>
          <StepList />
          <div className="mt-6">
            <ActivationNote />
          </div>
        </Container>
      </section>

      <section className="section-rule py-16 sm:py-20">
        <Container className="max-w-4xl">
          <div className="rounded-2xl border border-white/[0.1] bg-surface/60 p-7 sm:p-8">
            <h2 className="font-display text-xl font-bold text-foreground">{p.risksTitle}</h2>
            <Bullets items={p.risks} icon={TriangleAlert} />
          </div>
        </Container>
      </section>

      <StatusBoard />

      <FinalCta location="before-you-start" />
    </>
  )
}
