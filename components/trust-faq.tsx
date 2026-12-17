'use client'

import Link from 'next/link'
import { OfficialText } from '@/components/official-badge'
import { ArrowRight, CalendarClock, KeyRound, MessageCircle, PackageCheck, ShieldCheck, TriangleAlert } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { FaqList } from '@/components/faq-list'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'

const icons = [CalendarClock, PackageCheck, KeyRound, MessageCircle, ShieldCheck, TriangleAlert]

export function Trust() {
  const { t, lang } = useLanguage()
  const s = t.trust

  return (
    <section id="trust" className="section-rule relative overflow-hidden py-20 sm:py-28" aria-labelledby="trust-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/3 size-[28rem] rounded-full bg-gold/[0.045] blur-[120px]"
      />
      <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 bottom-0 h-72 opacity-25" />
      <Container className="relative">
        <SectionHeading eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {s.items.map((item, i) => {
            const Icon = icons[i]
            return (
              <li key={item.title} className="h-full">
                <Reveal delay={i * 45} className="h-full">
                  <div
                    data-spotlight
                    className={`card-premium group relative flex h-full flex-col overflow-hidden rounded-3xl p-6 sm:p-7 ${
                      i === 0 ? 'lg:border-gold/25' : ''
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="num-ghost right-5 top-4 text-[3.4rem] opacity-70"
                    >
                      0{i + 1}
                    </span>
                    <span className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl border border-gold/30 bg-[linear-gradient(145deg,rgba(214,175,98,0.18),rgba(214,175,98,0.04))] text-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="size-[1.15rem]" aria-hidden="true" />
                    </span>
                    <h3 className="font-display relative mt-6 text-base font-bold tracking-tight text-foreground transition-colors group-hover:text-gold-light sm:text-[1.05rem]">
                      <OfficialText>{item.title}</OfficialText>
                    </h3>
                    <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
                      <OfficialText>{item.text}</OfficialText>
                    </p>
                    <span aria-hidden="true" className="mt-auto block pt-5">
                      <span className="block h-px w-full bg-gradient-to-r from-gold/25 via-white/[0.05] to-transparent" />
                    </span>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ul>
        <Reveal delay={120} className="mt-8">
          <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
              {lang === 'es' ? 'Reglas claras · Sin promesas de ganancias' : 'Clear rules · No earnings promises'}
            </p>
            <span aria-hidden="true" className="hairline-x hidden w-40 sm:block" />
          </div>
        </Reveal>
      </Container>
    </section>
  )
}

export function FaqPreview() {
  const { t, lang } = useLanguage()
  const f = t.faq

  return (
    <section id="faq" className="section-rule relative overflow-hidden py-20 sm:py-28" aria-labelledby="faq-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-10 size-[26rem] rounded-full bg-gold/[0.05] blur-[120px]"
      />
      <Container className="relative grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading eyebrow={f.eyebrow} title={f.title} />
          <div className="mt-6">
            <CtaLink href="/help" event="cta_help" location="faq" variant="text">
              {f.more}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </CtaLink>
          </div>
          <Reveal delay={120} className="mt-8 hidden lg:block">
            <div className="gold-rim relative overflow-hidden rounded-2xl border border-gold/20 bg-[linear-gradient(140deg,rgba(214,175,98,0.1),rgba(255,255,255,0.015)_60%)] p-5">
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-gold/70">
                BullionTeam
              </span>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {lang === 'es'
                  ? '¿No encontrás tu respuesta? Escribinos y te orientamos.'
                  : "Can't find your answer? Write to us and we'll guide you."}
              </p>
              <Link
                href="/contact"
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gold-light transition-colors hover:text-foreground"
              >
                {lang === 'es' ? 'Ir a contacto' : 'Go to contact'}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
        <Reveal delay={80}>
          <FaqList items={f.items} />
        </Reveal>
      </Container>
    </section>
  )
}
