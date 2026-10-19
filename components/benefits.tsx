'use client'

import { OfficialText } from '@/components/official-badge'
import { Gauge, Headset, KeyRound, LayoutDashboard, Network, UserRound } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'

const icons = [Network, KeyRound, Gauge, LayoutDashboard, UserRound, Headset]

export function Benefits() {
  const { t } = useLanguage()
  const b = t.benefits

  return (
    <section className="section-rule py-20 sm:py-24" aria-labelledby="benefits-title">
      <Container>
        <SectionHeading eyebrow={b.eyebrow} title={b.title} subtitle={b.subtitle} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {b.items.map((item, i) => {
            const Icon = icons[i]
            return (
              <li key={item.title}>
                <Reveal delay={i * 50} className="h-full">
                  <article className="card-premium flex h-full flex-col rounded-2xl p-6">
                    <span className="flex size-11 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="font-display mt-5 text-lg font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground"><OfficialText>{item.text}</OfficialText></p>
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
