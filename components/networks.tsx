'use client'

import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { MULTI_CHAIN_PRICE, NETWORKS, PLAN_PRICE } from '@/lib/content'

export function Networks() {
  const { t } = useLanguage()
  const steps = t.networks.flow.steps
  const last = steps.length - 1

  return (
    <section id="networks" className="relative isolate overflow-hidden px-5 py-24 sm:px-8 lg:py-32">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(55% 40% at 50% 0%, rgb(212 171 90 / 0.10) 0%, transparent 70%), radial-gradient(45% 35% at 50% 100%, rgb(212 171 90 / 0.05) 0%, transparent 70%)',
        }}
      />
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={t.networks.eyebrow} title={t.networks.title} subtitle={t.networks.subtitle} />
        <Reveal className="mx-auto mt-5 max-w-2xl text-center">
          <p className="text-pretty text-sm leading-relaxed text-foreground/80 sm:text-base">{t.networks.explain}</p>
        </Reveal>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {NETWORKS.map((net, i) => (
            <li key={net.key}>
              <Reveal delay={(i % 3) * 80} className="h-full">
                <article
                  className="card-premium group relative flex h-full flex-col overflow-hidden rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1 hover:border-gold/40"
                  style={{ '--tint': net.tint } as CSSProperties}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full opacity-60 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
                    style={{ background: 'rgb(var(--tint) / 0.14)' }}
                  />
                  <span
                    aria-hidden="true"
                    className="font-display pointer-events-none absolute -bottom-6 right-4 select-none text-8xl font-semibold leading-none tracking-tighter text-white/[0.03]"
                  >
                    {net.symbol}
                  </span>

                  <div className="relative flex items-start justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <span
                        aria-hidden="true"
                        className="font-display flex size-14 items-center justify-center rounded-full border bg-black/40 text-2xl text-gold-light"
                        style={{
                          borderColor: 'rgb(var(--tint) / 0.45)',
                          boxShadow: 'inset 0 0 18px rgb(var(--tint) / 0.18)',
                        }}
                      >
                        {net.glyph}
                      </span>
                      <div>
                        <h3 className="font-display text-xl font-semibold text-foreground">{net.name}</h3>
                        <p className="font-mono text-xs tracking-widest text-gold">{net.symbol}</p>
                      </div>
                    </div>
                    <span className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                      <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
                      {t.networks.status}
                    </span>
                  </div>

                  <div className="gold-line relative my-6" />

                  <p className="relative flex-1 text-sm leading-relaxed text-muted-foreground">{t.networks.desc[net.key]}</p>

                  <p className="relative mt-6 flex items-baseline gap-1">
                    <span className="font-display text-gold-gradient text-4xl font-semibold tracking-tight">
                      ${PLAN_PRICE}
                    </span>
                    <span className="text-sm text-muted-foreground">{t.networks.perMonth}</span>
                  </p>

                  <a
                    href="#pricing"
                    className="btn-ghost relative mt-5 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-foreground"
                  >
                    {t.networks.cta}
                    <span className="sr-only"> {net.name}</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="mt-5">
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-gold/50 bg-gradient-to-br from-gold/[0.12] via-[#14110a] to-[#0c0b08] p-7 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="relative">
              <h3 className="font-display text-2xl font-semibold text-foreground">{t.networks.multiTitle}</h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{t.networks.multiText}</p>
            </div>
            <div className="relative flex flex-col gap-4 sm:items-end">
              <p className="flex items-baseline gap-1">
                <span className="font-display text-gold-gradient text-4xl font-semibold tracking-tight">
                  ${MULTI_CHAIN_PRICE}
                </span>
                <span className="text-sm text-muted-foreground">{t.networks.perMonth}</span>
              </p>
              <a
                href="#pricing"
                className="btn-gold inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold"
              >
                {t.networks.multiCta}
              </a>
            </div>
          </div>
        </Reveal>

        <div className="mt-24">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h3 className="font-display text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {t.networks.flow.title}
            </h3>
          </Reveal>

          <ol className="mt-12 grid gap-12 lg:grid-cols-4 lg:gap-12">
            {steps.map((step, i) => (
              <li key={step.title} className="relative">
                <Reveal delay={i * 100} className="card-premium relative h-full overflow-hidden rounded-2xl p-6">
                  <span
                    aria-hidden="true"
                    className="font-display text-gold-gradient text-4xl font-semibold leading-none tracking-tight"
                  >
                    0{i + 1}
                  </span>
                  <div className="gold-line my-5" />
                  <h4 className="font-display text-base font-semibold text-foreground">{step.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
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
        </div>
      </div>
    </section>
  )
}
