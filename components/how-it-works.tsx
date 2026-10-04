'use client'

import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'

export function HowItWorks() {
  const { t } = useLanguage()
  return (
    <section id="how-it-works" className="px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={t.how.eyebrow} title={t.how.title} subtitle={t.how.subtitle} />
        <ol className="mt-16 grid gap-5 md:grid-cols-3">
          {t.how.steps.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 100} className="card-premium relative h-full overflow-hidden rounded-2xl p-8">
                <span
                  aria-hidden="true"
                  className="font-display text-gold-gradient text-6xl font-semibold leading-none tracking-tight"
                >
                  0{i + 1}
                </span>
                <div className="gold-line my-6" />
                <h3 className="font-display text-xl font-semibold text-foreground">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
