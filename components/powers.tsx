'use client'

import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { POWER_MULTIPLIERS, TELEGRAM_URL } from '@/lib/content'

export function Powers() {
  const { t } = useLanguage()
  const p = t.powers

  return (
    <section id="powers" className="relative isolate overflow-hidden border-y border-white/[0.07] bg-surface/50 px-5 py-20 sm:px-8 lg:py-24">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background: 'radial-gradient(45% 40% at 50% 0%, rgb(212 171 90 / 0.07) 0%, transparent 70%)',
        }}
      />
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

        <Reveal className="mx-auto mt-8 max-w-3xl">
          <p className="rounded-xl border border-gold/25 bg-gold/[0.05] px-5 py-4 text-center text-sm leading-relaxed text-foreground/90">
            {p.defaultNote}
          </p>
        </Reveal>

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {POWER_MULTIPLIERS.map((mult, i) => {
            const flagship = mult === 'x12'
            return (
              <li key={mult}>
                <Reveal delay={i * 80} className="h-full">
                  <article
                    className={`group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 ${
                      flagship
                        ? 'border border-gold/50 bg-gradient-to-b from-gold/[0.10] via-[#14110a] to-[#0c0b08] shadow-[0_24px_60px_-34px_rgb(212_171_90/0.45)]'
                        : 'card-premium'
                    }`}
                  >
                    {flagship && (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-14 -top-14 size-40 rounded-full bg-gold/20 blur-3xl"
                        />
                        <span className="absolute right-3 top-3 rounded-full border border-gold/50 bg-gold/10 px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-gold-light">
                          {p.flagship}
                        </span>
                      </>
                    )}

                    <p className="eyebrow">
                      {p.power} {mult}
                    </p>

                    <p
                      className={`font-display mt-3 text-4xl font-semibold leading-none tracking-tighter sm:text-5xl ${
                        flagship ? 'text-gold-gradient' : 'text-foreground/90 group-hover:text-gold-gradient'
                      }`}
                      aria-hidden="true"
                    >
                      {mult}
                    </p>

                    <div className="gold-line my-4" />

                    <p className="flex-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">{p.cards[mult]}</p>

                    <a
                      href={TELEGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-5 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-3 text-xs font-semibold sm:px-4 sm:text-sm ${
                        flagship ? 'btn-gold' : 'btn-ghost text-foreground'
                      }`}
                    >
                      {p.cta}
                      <span className="sr-only"> {mult}</span>
                      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                    </a>
                  </article>
                </Reveal>
              </li>
            )
          })}
        </ul>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <Reveal>
            <div className="card-premium h-full rounded-2xl p-6">
              <h3 className="font-display text-lg font-semibold text-foreground">{p.meaning.title}</h3>
              <div className="mt-3 space-y-2">
                {p.meaning.lines.map((line) => (
                  <p key={line} className="text-sm leading-relaxed text-muted-foreground">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="card-premium h-full rounded-2xl p-6">
              <h3 className="font-display text-lg font-semibold text-foreground">{p.multiple.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.multiple.text}</p>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-8 text-center">
          <p className="font-mono text-xs text-muted-foreground/80">{p.pricingNote}</p>
        </Reveal>
      </div>
    </section>
  )
}
