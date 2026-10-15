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

        <div className="relative isolate mx-auto flex w-full items-center justify-center lg:-mr-4">
          <div className="relative aspect-square w-full max-w-[340px] sm:max-w-[500px] lg:max-w-[580px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[16%] bg-[radial-gradient(closest-side,rgba(214,175,98,0.22)_0%,rgba(214,175,98,0.09)_42%,transparent_100%)] blur-2xl"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              fill="none"
              className="pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_78%,transparent)]"
            >
              <circle cx="50" cy="50" r="49" stroke="rgb(214 175 98)" strokeOpacity="0.2" strokeWidth="0.18" />
              <circle
                cx="50"
                cy="50"
                r="41"
                stroke="rgb(214 175 98)"
                strokeOpacity="0.26"
                strokeWidth="0.22"
                strokeDasharray="0.4 1.8"
                strokeLinecap="round"
              />
            </svg>
            <div className="hero-float absolute inset-0 flex items-center justify-center">
              <Image
                src="/images/bullion-mask-transparent.png"
                alt={h.maskAlt}
                width={514}
                height={713}
                priority
                sizes="(min-width: 1024px) 420px, (min-width: 640px) 360px, 250px"
                className="h-[84%] w-auto select-none [filter:drop-shadow(0_0_26px_rgba(214,175,98,0.16))_drop-shadow(0_26px_34px_rgba(0,0,0,0.55))]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
