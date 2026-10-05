'use client'

import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { TELEGRAM_URL } from '@/lib/content'

export function GetAccess() {
  const { t } = useLanguage()
  const a = t.access

  return (
    <section id="get-access" className="border-t border-white/[0.07] px-5 py-20 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow={a.eyebrow} title={a.title} subtitle={a.subtitle} />

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {a.steps.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 70} className="h-full">
                <div className="card-premium h-full rounded-2xl p-5">
                  <span className="font-mono text-xs tracking-[0.2em] text-gold">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="font-display mt-3 text-base font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-8 flex flex-col items-center gap-5 text-center">
          <p className="max-w-xl text-sm text-muted-foreground">{a.paymentNote}</p>
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
          >
            {a.cta}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <p className="font-mono text-xs text-muted-foreground/70">{a.checkoutNote}</p>
        </Reveal>
      </div>
    </section>
  )
}
