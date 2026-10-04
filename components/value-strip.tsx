'use client'

import { Globe, Layers, Clock, KeyRound } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'

const icons = [Globe, Layers, KeyRound, Clock]

export function ValueStrip() {
  const { t } = useLanguage()
  return (
    <section aria-label="Highlights" className="border-y border-white/[0.07] bg-surface/60">
      <ul className="mx-auto grid max-w-7xl grid-cols-1 gap-px bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-4">
        {t.value.map((item, i) => {
          const Icon = icons[i]
          return (
            <li key={item.title} className="bg-background">
              <Reveal delay={i * 80} className="flex h-full flex-col gap-3 px-6 py-8 sm:px-8">
                <Icon className="size-5 text-gold" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </Reveal>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
