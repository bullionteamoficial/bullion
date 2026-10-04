'use client'

import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

export function Hero() {
  const { t } = useLanguage()

  return (
    <section id="top" className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(60% 50% at 72% 45%, rgb(212 171 90 / 0.10) 0%, transparent 70%), radial-gradient(40% 40% at 10% 100%, rgb(255 255 255 / 0.03) 0%, transparent 70%)',
        }}
      />

      <div className="mx-auto flex min-h-svh max-w-7xl flex-col px-5 pt-16 sm:px-8 lg:flex-row lg:items-center">
        <div className="relative z-10 order-2 pb-16 pt-2 lg:order-1 lg:w-[52%] lg:py-24">
          <p className="eyebrow mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
            {t.hero.eyebrow}
          </p>
          <h1 className="font-display text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl xl:text-7xl">
            {t.hero.title1} <span className="text-gold-gradient">{t.hero.title2}</span>
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t.hero.text}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="#powers"
              className="btn-gold group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
            >
              {t.hero.cta1}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#how-it-works"
              className="btn-ghost inline-flex items-center justify-center rounded-full px-7 py-3.5 text-sm font-medium text-foreground"
            >
              {t.hero.cta2}
            </a>
          </div>
        </div>

        <div className="relative order-1 h-[340px] sm:h-[440px] lg:absolute lg:inset-y-0 lg:right-0 lg:order-2 lg:h-auto lg:w-[62%]">
          <div
            className="absolute inset-0"
            style={{
              maskImage: 'radial-gradient(closest-side at 50% 50%, #000 55%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(closest-side at 50% 50%, #000 55%, transparent 100%)',
            }}
          >
            <Image
              src="/images/bullion-mask.png"
              alt={t.hero.maskAlt}
              fill
              priority
              sizes="(min-width: 1024px) 62vw, 100vw"
              className="scale-[1.35] object-cover object-center mix-blend-screen sm:scale-110 lg:scale-100"
            />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-background"
      />
    </section>
  )
}
