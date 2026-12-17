'use client'

import { OfficialText } from '@/components/official-badge'
import { Gauge, Headset, KeyRound, LayoutDashboard, Network, UserRound } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'

const icons = [Network, KeyRound, Gauge, LayoutDashboard, UserRound, Headset]

// Asymmetric editorial bento: 5 / 4 / 3 on the first row, 3 / 4 / 5 on the second.
const spans = [
  'lg:col-span-5',
  'lg:col-span-4',
  'lg:col-span-3',
  'lg:col-span-3',
  'lg:col-span-4',
  'lg:col-span-5',
]

export function Benefits() {
  const { t } = useLanguage()
  const b = t.benefits

  return (
    <section className="section-rule relative overflow-hidden py-20 sm:py-28" aria-labelledby="benefits-title">
      <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 top-0 h-80 opacity-35" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-1/4 size-[30rem] rounded-full bg-gold/[0.05] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="inset-grid pointer-events-none absolute inset-x-0 bottom-0 h-[28rem] opacity-40"
      />
      <Container className="relative">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading eyebrow={b.eyebrow} title={b.title} subtitle={b.subtitle} />
          <Reveal delay={120} className="hidden shrink-0 lg:block">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="hairline-x w-16" />
              <span className="meta-chip">
                <span aria-hidden="true" className="size-1 rotate-45 bg-gold" />
                {String(b.items.length).padStart(2, '0')} · BULLION
              </span>
            </div>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          {b.items.map((item, i) => {
            const Icon = icons[i]
            const feature = i === 0 || i === b.items.length - 1
            return (
              <li key={item.title} className={spans[i]}>
                <Reveal delay={i * 55} className="h-full">
                  <article
                    data-spotlight
                    className={`card-premium sheen-sweep group relative flex h-full min-h-[13.5rem] flex-col overflow-hidden rounded-3xl p-6 sm:p-7 ${
                      feature ? 'lg:min-h-[15.5rem]' : ''
                    }`}
                  >
                    <span aria-hidden="true" className="sheen" />
                    <span
                      aria-hidden="true"
                      className={`num-ghost right-4 top-3 text-[4.4rem] transition-opacity duration-300 group-hover:opacity-80 ${
                        feature ? 'text-[5.4rem]' : ''
                      }`}
                    >
                      0{i + 1}
                    </span>
                    {feature ? (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[radial-gradient(circle,rgba(214,175,98,0.16),transparent_70%)]"
                      />
                    ) : null}

                    <div className="relative flex items-start justify-between gap-4">
                      <span
                        className={`flex shrink-0 items-center justify-center rounded-2xl border border-gold/30 bg-[linear-gradient(145deg,rgba(214,175,98,0.2),rgba(214,175,98,0.04))] text-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_14px_30px_-18px_rgba(214,175,98,0.55)] transition-transform duration-300 group-hover:scale-105 ${
                          feature ? 'size-12' : 'size-11'
                        }`}
                      >
                        <Icon className={feature ? 'size-[1.35rem]' : 'size-5'} aria-hidden="true" />
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-1 flex items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-gold/45"
                      >
                        <span className="size-1 rounded-full bg-gold/60" />
                        {feature ? 'CORE' : 'MOD'}
                      </span>
                    </div>

                    <div className="relative mt-auto pt-7">
                      <span aria-hidden="true" className="mb-3 block h-px w-8 bg-gradient-to-r from-gold/80 to-transparent" />
                      <h3
                        className={`font-display font-bold tracking-tight text-foreground transition-colors duration-200 group-hover:text-gold-light ${
                          feature ? 'text-[1.2rem] sm:text-[1.35rem]' : 'text-lg'
                        }`}
                      >
                        <OfficialText>{item.title}</OfficialText>
                      </h3>
                      <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-muted-foreground">
                        <OfficialText>{item.text}</OfficialText>
                      </p>
                    </div>
                  </article>
                </Reveal>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}
