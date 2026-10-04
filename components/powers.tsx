'use client'

import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { POWER_MULTIPLIERS, TELEGRAM_URL } from '@/lib/content'

export function Powers() {
  const { t } = useLanguage()

  return (
    <section id="powers" className="relative isolate overflow-hidden border-y border-white/[0.07] bg-surface/50 px-5 py-24 sm:px-8 lg:py-32">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(50% 45% at 50% 0%, rgb(212 171 90 / 0.12) 0%, transparent 70%), radial-gradient(40% 40% at 90% 100%, rgb(212 171 90 / 0.06) 0%, transparent 70%)',
        }}
      />
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={t.powers.eyebrow} title={t.powers.title} subtitle={t.powers.subtitle} />

        <ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
          {POWER_MULTIPLIERS.map((mult, i) => {
            const card = t.powers.cards[mult]
            const flagship = mult === 'x12'
            return (
              <li key={mult} className={flagship ? 'lg:-my-4' : ''}>
                <Reveal delay={i * 90} className="h-full">
                  <article
                    className={`group relative flex h-full flex-col overflow-hidden rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1 ${
                      flagship
                        ? 'border border-gold/60 bg-gradient-to-b from-gold/[0.14] via-[#14110a] to-[#0c0b08] shadow-[0_30px_80px_-30px_rgb(212_171_90/0.5)] sm:p-8'
                        : 'card-premium'
                    }`}
                  >
                    {flagship && (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-gold/25 blur-3xl"
                        />
                        <span className="absolute right-5 top-5 rounded-full border border-gold/50 bg-gold/10 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-gold-light">
                          {t.powers.flagship}
                        </span>
                      </>
                    )}

                    <p className="eyebrow">
                      {t.powers.power} {mult}
                    </p>

                    <p
                      className={`font-display mt-6 font-semibold leading-none tracking-tighter ${
                        flagship ? 'text-gold-gradient text-8xl' : 'text-7xl text-foreground/90 group-hover:text-gold-gradient'
                      }`}
                      aria-hidden="true"
                    >
                      {mult}
                    </p>

                    <div className="gold-line my-7" />

                    <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{card.desc}</p>

                    <p className="mt-6 flex items-center gap-2 font-mono text-xs text-foreground/80">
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
                      className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${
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

        <Reveal className="mx-auto mt-16 max-w-2xl text-center">
          <p className="text-sm leading-relaxed text-muted-foreground">{t.powers.note}</p>
          <p className="mt-2 font-mono text-xs text-muted-foreground/70">{t.powers.footnote}</p>
        </Reveal>
      </div>
    </section>
  )
}
