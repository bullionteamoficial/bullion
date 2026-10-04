'use client'

import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'

export function HowItWorks() {
  const { t } = useLanguage()
  const last = t.how.steps.length - 1

  return (
    <section id="how-it-works" className="px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={t.how.eyebrow} title={t.how.title} subtitle={t.how.subtitle} />

        <ol className="mt-16 grid gap-12 lg:grid-cols-4 lg:gap-12">
          {t.how.steps.map((step, i) => (
            <li key={step.title} className="relative">
              <Reveal delay={i * 100} className="card-premium relative h-full overflow-hidden rounded-2xl p-7">
                <div className="flex items-center justify-between">
                  <span
                    aria-hidden="true"
                    className="font-display text-gold-gradient text-5xl font-semibold leading-none tracking-tight"
                  >
                    0{i + 1}
                  </span>
                  <span className="rounded-full border border-gold/30 bg-gold/[0.06] px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-gold-light">
                    {step.tag}
                  </span>
                </div>
                <div className="gold-line my-6" />
                <h3 className="font-display text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </Reveal>

              {i !== last && (
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-full h-12 w-px -translate-x-1/2 bg-gradient-to-b from-gold/70 to-gold/10 lg:left-full lg:top-1/2 lg:h-px lg:w-12 lg:-translate-y-1/2 lg:translate-x-0 lg:bg-gradient-to-r"
                >
                  <span className="absolute bottom-0 left-1/2 size-2 -translate-x-1/2 translate-y-1/2 rotate-45 border-b border-r border-gold/80 lg:bottom-auto lg:left-auto lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-1/2 lg:-rotate-45" />
                </span>
              )}
            </li>
          ))}
        </ol>

        <p className="mt-12 text-center font-mono text-xs text-muted-foreground/70">{t.how.note}</p>
      </div>
    </section>
  )
}
