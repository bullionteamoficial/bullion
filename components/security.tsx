'use client'

import { Eye, Layers, LifeBuoy, Tag, Wallet } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'

const icons = [Tag, Layers, Eye, Wallet, LifeBuoy]

export function Security() {
  const { t } = useLanguage()
  return (
    <section id="transparency" className="px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={t.security.eyebrow} title={t.security.title} />
        <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {t.security.items.map((item, i) => {
            const Icon = icons[i]
            return (
              <li key={item.title} className={i === 4 ? 'sm:col-span-2 lg:col-span-1' : ''}>
                <Reveal delay={i * 80} className="card-premium h-full rounded-2xl p-6">
                  <span className="flex size-11 items-center justify-center rounded-full border border-gold/40 bg-gold/[0.07]">
                    <Icon className="size-5 text-gold-light" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <h3 className="font-display mt-6 text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </Reveal>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
