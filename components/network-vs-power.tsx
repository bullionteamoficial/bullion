'use client'

import { Plus } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { NETWORKS, POWER_MULTIPLIERS } from '@/lib/content'

export function NetworkVsPower() {
  const { t } = useLanguage()
  const c = t.compare

  return (
    <section id="network-vs-power" className="border-t border-white/[0.07] px-5 py-20 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} />

        <div className="mt-12 grid items-stretch gap-4 md:grid-cols-[1.15fr_auto_1fr]">
          <Reveal className="h-full">
            <article className="relative h-full overflow-hidden rounded-2xl border border-gold/50 bg-gradient-to-b from-gold/[0.10] via-[#14110a] to-[#0c0b08] p-7 shadow-[0_24px_60px_-34px_rgb(212_171_90/0.45)]">
              <p className="eyebrow">{c.network.label}</p>
              <h3 className="font-display mt-3 text-2xl font-semibold text-foreground">{c.network.headline}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.network.text}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label={c.network.label}>
                {NETWORKS.map((n) => (
                  <li
                    key={n.key}
                    className="rounded-full border border-gold/40 bg-gold/[0.07] px-3 py-1.5 font-mono text-xs tracking-wider text-gold-light"
                  >
                    {n.symbol}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>

          <div aria-hidden="true" className="flex items-center justify-center py-1 md:py-0">
            <span className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-surface text-gold">
              <Plus className="size-4" />
            </span>
          </div>

          <Reveal delay={80} className="h-full">
            <article className="card-premium h-full rounded-2xl p-7">
              <p className="eyebrow">{c.power.label}</p>
              <h3 className="font-display mt-3 text-2xl font-semibold text-foreground">{c.power.headline}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.power.text}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label={c.power.label}>
                <li className="flex items-center gap-2 rounded-full border border-gold/40 bg-gold/[0.07] px-3 py-1.5 font-mono text-xs tracking-wider text-gold-light">
                  x1
                  <span className="text-[0.6rem] uppercase tracking-[0.14em] text-gold/80">{c.power.included}</span>
                </li>
                {POWER_MULTIPLIERS.map((m) => (
                  <li
                    key={m}
                    className="rounded-full border border-white/10 px-3 py-1.5 font-mono text-xs tracking-wider text-muted-foreground"
                  >
                    {m}
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                x2 · x4 · x8 · x12 — {c.power.additional}
              </p>
            </article>
          </Reveal>
        </div>

        <Reveal className="mt-6">
          <p className="text-center text-sm text-muted-foreground">{c.footer}</p>
        </Reveal>
      </div>
    </section>
  )
}
