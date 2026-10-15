'use client'

import Image from 'next/image'
import { ArrowRight, Check } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'

export function Hero() {
  const { t } = useLanguage()
  const h = t.hero

  return (
    <section className="hero-glow relative overflow-hidden px-5 pb-16 pt-28 sm:px-8 lg:pb-20 lg:pt-32">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <div>
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            {h.eyebrow}
          </p>
          <h1 className="font-display mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground text-balance sm:text-5xl lg:text-6xl">
            {h.title1} <span className="text-gold-gradient">{h.title2}</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">{h.text}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <CtaLink href="/register" event="cta_create_account" location="hero" className="sm:px-8">
              {t.cta.start}
              <ArrowRight className="size-4" aria-hidden="true" />
            </CtaLink>
            <CtaLink href="/how-it-works" event="cta_how_it_works" location="hero" variant="ghost">
              {t.cta.how}
            </CtaLink>
          </div>

          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            {h.micro.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <Check className="size-3.5 text-gold" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>

          <ul className="mt-8 flex flex-wrap gap-2.5" aria-label={t.hero.eyebrow}>
            {h.chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-foreground/85"
              >
                {chip}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative isolate -mt-10 mx-auto flex w-full max-w-xl items-center justify-center py-2 sm:-mt-6 sm:py-4 lg:-mr-6 lg:mt-0 lg:max-w-none lg:py-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 size-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(214,175,98,0.18)_0%,rgba(214,175,98,0.07)_34%,transparent_72%)] blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[8%] left-1/2 h-10 w-[48%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse,rgba(214,175,98,0.12),transparent_70%)] blur-xl"
          />
          <Image
            src="/images/bullion-mask.png"
            alt={h.maskAlt}
            width={1408}
            height={768}
            priority
            sizes="(min-width: 1024px) 54vw, 96vw"
            className="relative z-10 h-auto w-full max-w-none object-contain [mask-image:radial-gradient(ellipse_47%_62%_at_50%_50%,#000_52%,rgba(0,0,0,0.94)_67%,transparent_96%)] sm:w-[108%] lg:w-[118%]"
          />
        </div>
      </div>
    </section>
  )
}
