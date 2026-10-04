'use client'

import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { NETWORKS } from '@/lib/content'

export function Networks() {
  const { t } = useLanguage()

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

        <ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

                  <a
                    href="#pricing"
                    className="btn-ghost relative mt-7 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-foreground"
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
        <p className="mt-8 text-center font-mono text-xs text-muted-foreground/70">{t.networks.demo}</p>
      </div>
    </section>
  )
}
