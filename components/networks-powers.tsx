'use client'

import { ArrowRight, ChevronDown } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'
import { MULTI_CHAIN_PRICE, NETWORKS, PLAN_PRICE, POWER_MULTIPLIERS, TELEGRAM_URL } from '@/lib/content'

export function NetworksPowers() {
  const { t } = useLanguage()
  const n = t.networks

  return (
    <section id="networks" className="section-rule bg-surface/40 py-20 sm:py-24" aria-labelledby="networks-title">
      <Container>
        <SectionHeading eyebrow={n.eyebrow} title={n.title} subtitle={n.subtitle} />

        <h3 className="sr-only">{n.networksLabel}</h3>
        <ul className="mt-12 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NETWORKS.map((net, i) => (
            <li key={net.key}>
              <Reveal delay={i * 40}>
                <details className="group card-premium rounded-2xl p-5">
                  <summary className="flex cursor-pointer list-none items-center gap-4 [&::-webkit-details-marker]:hidden">
                    <span
                      aria-hidden="true"
                      className="flex size-12 shrink-0 items-center justify-center rounded-xl border text-xl font-bold"
                      style={{
                        color: `rgb(${net.tint})`,
                        borderColor: `rgb(${net.tint} / 0.4)`,
                        background: `rgb(${net.tint} / 0.1)`,
                      }}
                    >
                      {net.glyph}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span className="font-display text-lg font-semibold text-foreground">{net.name}</span>
                        <span className="font-mono text-xs text-muted-foreground">{net.symbol}</span>
                      </span>
                      <span className="mt-0.5 block text-sm text-foreground">
                        ${PLAN_PRICE}
                        <span className="text-muted-foreground">{n.perMonth}</span>
                        <span className="text-muted-foreground"> · {n.includes}</span>
                      </span>
                    </span>
                    <span className="sr-only group-open:hidden">{n.details}</span>
                    <span className="sr-only hidden group-open:inline">{n.hideDetails}</span>
                    <ChevronDown
                      className="size-5 shrink-0 text-gold transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-4 border-t border-white/[0.08] pt-4 text-sm leading-relaxed text-muted-foreground">
                    {n.desc[net.key]}
                  </p>
                </details>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="mt-4">
          <div className="relative overflow-hidden rounded-2xl border border-gold/35 bg-gradient-to-br from-gold/[0.12] via-gold/[0.04] to-transparent p-6 sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-widest text-gold">
                  {n.multi.badge}
                </span>
                <h3 className="font-display mt-4 text-2xl font-bold text-foreground">{n.multi.title}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{n.multi.text}</p>
              </div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center md:gap-8">
                <p className="font-display text-4xl font-extrabold text-foreground">
                  ${MULTI_CHAIN_PRICE}
                  <span className="text-base font-medium text-muted-foreground">{n.perMonth}</span>
                </p>
                <CtaLink href={TELEGRAM_URL} external event="cta_telegram" location="multichain" variant="ghost">
                  {n.multi.cta}
                </CtaLink>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <p className="eyebrow">{n.powersLabel}</p>
              <h3 className="font-display mt-4 text-2xl font-bold text-foreground">{n.powersTitle}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{n.powersText}</p>
              <details className="group mt-5">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium text-gold hover:text-gold-light [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">{n.powerMore}</span>
                  <span className="hidden group-open:inline">{n.powerLess}</span>
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="mt-2 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {n.powerExplain.map((line) => (
                    <li key={line} className="flex gap-2">
                      <span className="mt-2 size-1 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
              </details>
            </div>

            <ul className="grid grid-cols-5 gap-2 sm:gap-3 lg:self-start">
              {(['x1', ...POWER_MULTIPLIERS] as const).map((power) => (
                <li
                  key={power}
                  className={`flex aspect-[3/4] flex-col items-center justify-center rounded-xl border text-center ${
                    power === 'x1' ? 'border-white/[0.12] bg-white/[0.03]' : 'border-gold/35 bg-gold/[0.07]'
                  }`}
                >
                  <span className="font-display text-xl font-extrabold text-foreground sm:text-3xl">{power}</span>
                  <span
                    className={`mt-2 text-[0.6rem] font-medium uppercase tracking-wider sm:text-[0.68rem] ${
                      power === 'x1' ? 'text-muted-foreground' : 'text-gold'
                    }`}
                  >
                    {power === 'x1' ? n.included : n.additional}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <div className="mt-12">
          <CtaLink href="/plans" event="cta_plans" location="networks" variant="text">
            {n.fullPlans}
            <ArrowRight className="size-4" aria-hidden="true" />
          </CtaLink>
        </div>
      </Container>
    </section>
  )
}
