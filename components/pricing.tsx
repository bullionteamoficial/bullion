'use client'

import { ArrowUpRight, Check } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { MULTI_CHAIN_PRICE, NETWORKS, PLAN_PRICE, TELEGRAM_URL } from '@/lib/content'

export function Pricing() {
  const { t } = useLanguage()
  const order = ['BTC', 'ETH', 'LTC', 'DOGE', 'SOL', 'XMR']
  const plans = order.map((symbol) => NETWORKS.find((n) => n.symbol === symbol)!)

  return (
    <section id="pricing" className="border-t border-white/[0.07] px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={t.pricing.eyebrow} title={t.pricing.title} subtitle={t.pricing.subtitle} />

        <Reveal className="mt-10">
          <ul className="flex flex-wrap justify-center gap-2">
            {t.pricing.terms.map((term) => (
              <li
                key={term}
                className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs text-muted-foreground"
              >
                <Check className="size-3.5 shrink-0 text-gold" aria-hidden="true" />
                {term}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="mt-12">
          <h3 className="eyebrow">{t.pricing.individual}</h3>
        </Reveal>

        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((net, i) => (
            <li key={net.key}>
              <Reveal delay={(i % 3) * 80} className="h-full">
                <article className="card-premium flex h-full flex-col rounded-2xl p-7">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                        {t.pricing.plan}
                      </p>
                      <h4 className="font-display mt-1 text-2xl font-semibold text-foreground">{net.symbol}</h4>
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-display flex size-10 items-center justify-center rounded-full border border-gold/40 bg-gold/[0.07] text-gold-light"
                    >
                      {net.glyph}
                    </span>
                  </div>
                  <p className="mt-6 flex items-baseline gap-1">
                    <span className="font-display text-gold-gradient text-5xl font-semibold tracking-tight">
                      ${PLAN_PRICE}
                    </span>
                    <span className="text-sm text-muted-foreground">{t.pricing.perMonth}</span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-3">
                    {t.pricing.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm text-muted-foreground">
                        <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={TELEGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost mt-8 rounded-full py-3 text-center text-sm font-medium text-foreground"
                  >
                    {t.pricing.cta}
                    <span className="sr-only"> {net.symbol}</span>
                  </a>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="mt-5">
          <article className="relative overflow-hidden rounded-2xl border border-gold/60 bg-gradient-to-br from-gold/[0.14] via-[#14110a] to-[#0c0b08] p-8 shadow-[0_30px_80px_-30px_rgb(212_171_90/0.45)] sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -top-20 size-64 rounded-full bg-gold/20 blur-3xl"
            />
            <div className="relative">
              <span className="rounded-full border border-gold/50 bg-gold/10 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-gold-light">
                {t.pricing.multi.badge}
              </span>
              <h3 className="font-display mt-5 text-3xl font-semibold text-foreground sm:text-4xl">
                {t.pricing.multi.name}
              </h3>
              <p className="mt-3 max-w-md text-muted-foreground">{t.pricing.multi.text}</p>
              <ul className="mt-6 space-y-3">
                {t.pricing.multi.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-foreground/85">
                    <Check className="mt-0.5 size-4 shrink-0 text-gold-light" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative mt-8 lg:mt-0 lg:min-w-64 lg:text-right">
              <p className="flex items-baseline gap-1 lg:justify-end">
                <span className="font-display text-gold-gradient text-6xl font-semibold tracking-tight">
                  ${MULTI_CHAIN_PRICE}
                </span>
                <span className="text-sm text-muted-foreground">{t.pricing.perMonth}</span>
              </p>
              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold mt-6 inline-flex w-full items-center justify-center rounded-full px-7 py-3.5 text-sm font-semibold lg:w-auto"
              >
                {t.pricing.cta}
                <span className="sr-only"> Multi-Chain</span>
              </a>
            </div>
          </article>
        </Reveal>

        <Reveal className="mt-5">
          <div className="card-premium flex flex-col gap-5 rounded-2xl p-7 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-foreground">{t.pricing.powersTitle}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.pricing.powersText}</p>
            </div>
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-foreground"
            >
              {t.pricing.powersCta}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
