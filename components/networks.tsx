'use client'

import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { NETWORKS } from '@/lib/content'

export function Networks() {
  const { t } = useLanguage()

  return (
    <section id="networks" className="px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={t.networks.eyebrow} title={t.networks.title} subtitle={t.networks.subtitle} />

        <ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {NETWORKS.map((net, i) => (
            <li key={net.key}>
              <Reveal delay={(i % 3) * 80} className="h-full">
                <article className="card-premium flex h-full flex-col rounded-2xl p-7">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <span
                        aria-hidden="true"
                        className="font-display flex size-12 items-center justify-center rounded-full border border-gold/40 bg-gold/[0.07] text-xl text-gold-light"
                      >
                        {net.glyph}
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-foreground">{net.name}</h3>
                        <p className="font-mono text-xs tracking-widest text-gold">{net.symbol}</p>
                      </div>
                    </div>
                    <span className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                      <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
                      {t.networks.status}
                    </span>
                  </div>
                  <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{t.networks.desc[net.key]}</p>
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
