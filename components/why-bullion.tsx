'use client'

import { Globe, KeyRound, Layers, Zap } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'

const icons = [Globe, KeyRound, Zap, Layers]

export function WhyBullion() {
  const { t } = useLanguage()
  return (
    <section id="why-bullion" aria-labelledby="why-bullion-title" className="border-y border-white/[0.07] bg-surface/60 px-5 py-16 sm:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow mb-4">{t.why.eyebrow}</p>
          <h2
            id="why-bullion-title"
            className="font-display text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl"
          >
            {t.why.title}
          </h2>
          <p className="mt-4 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">{t.why.text}</p>
        </Reveal>

        <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-4">
          {t.why.items.map((item, i) => {
            const Icon = icons[i]
            return (
              <li key={item.title} className="bg-background">
                <Reveal delay={i * 70} className="flex h-full flex-col gap-3 px-6 py-7">
                  <Icon className="size-5 text-gold" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </Reveal>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
