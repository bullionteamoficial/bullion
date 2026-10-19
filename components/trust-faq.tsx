'use client'

import { OfficialText } from '@/components/official-badge'
import { ArrowRight, CalendarClock, KeyRound, MessageCircle, PackageCheck, ShieldCheck, TriangleAlert } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { FaqList } from '@/components/faq-list'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'

const icons = [CalendarClock, PackageCheck, KeyRound, MessageCircle, ShieldCheck, TriangleAlert]

export function Trust() {
  const { t } = useLanguage()
  const s = t.trust

  return (
    <section id="trust" className="section-rule bg-surface/40 py-20 sm:py-24" aria-labelledby="trust-title">
      <Container>
        <SectionHeading eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle} />
        <ul className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {s.items.map((item, i) => {
            const Icon = icons[i]
            return (
              <li key={item.title}>
                <Reveal delay={i * 50}>
                  <div className="flex gap-4">
                    <Icon className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-base font-semibold text-foreground">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground"><OfficialText>{item.text}</OfficialText></p>
                    </div>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}

export function FaqPreview() {
  const { t } = useLanguage()
  const f = t.faq

  return (
    <section id="faq" className="section-rule py-20 sm:py-24" aria-labelledby="faq-title">
      <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <SectionHeading eyebrow={f.eyebrow} title={f.title} />
          <div className="mt-6">
            <CtaLink href="/help" event="cta_help" location="faq" variant="text">
              {f.more}
              <ArrowRight className="size-4" aria-hidden="true" />
            </CtaLink>
          </div>
        </div>
        <FaqList items={f.items} />
      </Container>
    </section>
  )
}
