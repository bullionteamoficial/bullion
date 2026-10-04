'use client'

import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { POWER_MULTIPLIERS, TELEGRAM_URL } from '@/lib/content'

export function Powers() {
  const { t } = useLanguage()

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
        <SectionHeading eyebrow={t.powers.eyebrow} title={t.powers.title} subtitle={t.powers.subtitle} />

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {POWER_MULTIPLIERS.map((mult, i) => {
            const card = t.powers.cards[mult]
            const flagship = mult === 'x12'
            return (
              <li key={mult}>
                <Reveal delay={i * 80} className="h-full">
                  <article
                    className={`group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 ${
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
                        <span className="absolute right-4 top-4 rounded-full border border-gold/50 bg-gold/10 px-2.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-gold-light">
                          {t.powers.flagship}
                        </span>
                      </>
                    )}

                    <p className="eyebrow">
                      {t.powers.power} {mult}
                    </p>

                    <p
                      className={`font-display mt-4 text-5xl font-semibold leading-none tracking-tighter ${
                        flagship ? 'text-gold-gradient' : 'text-foreground/90 group-hover:text-gold-gradient'
                      }`}
                      aria-hidden="true"
                    >
                      {mult}
                    </p>

                    <div className="gold-line my-5" />

                    <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{card.desc}</p>

                    <p className="mt-5 flex items-center gap-2 font-mono text-xs text-foreground/80">
                      <span
                        className={`size-1.5 rounded-full ${flagship ? 'bg-gold-light' : 'bg-gold'}`}
                        aria-hidden="true"
                      />
                      {card.status}
                    </p>

                    <a
                      href={TELEGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-5 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ${
                        flagship ? 'btn-gold' : 'btn-ghost text-foreground'
                      }`}
                    >
                      {t.powers.cta}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  </article>
                </Reveal>
              </li>
            )
          })}
        </ul>

        <Reveal className="mx-auto mt-12 max-w-2xl text-center">
          <p className="text-sm leading-relaxed text-muted-foreground">{t.powers.note}</p>
          <p className="mt-2 font-mono text-xs text-muted-foreground/70">{t.powers.footnote}</p>
        </Reveal>
      </div>
    </section>
  )
}
