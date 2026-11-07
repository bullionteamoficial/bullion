'use client'

import { ArrowRight, Check } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { pricingCopy } from '@/lib/pricing-copy'
import { HeroDashboardPreview } from '@/components/hero-dashboard-preview'

export function Hero() {
  const { t, lang } = useLanguage()
  const h = t.hero
  const offer = pricingCopy(lang)

  return (
    <section className="hero-glow relative overflow-hidden px-5 pb-8 pt-24 sm:px-8 sm:pb-16 sm:pt-28 lg:pb-24 lg:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_60%_100%_at_78%_0%,rgba(214,175,98,0.10),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,rgba(214,175,98,0.35),transparent)]"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-5 sm:gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <div>
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-10 bg-[linear-gradient(90deg,transparent,rgb(214_175_98))]" aria-hidden="true" />
            {h.eyebrow}
          </p>
          <h1 className="font-display mt-5 text-4xl font-extrabold leading-[1.05] tracking-[-0.025em] text-foreground text-balance sm:text-5xl lg:text-[3.9rem]">
            {h.title1} <span className="text-gold-gradient">{h.title2}</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-[1.7] text-muted-foreground text-pretty sm:text-[1.0625rem]">{h.text}</p>
          <div className="mt-4 max-w-xl rounded-xl border border-gold/30 bg-gold/[0.06] px-4 py-3">
            <p className="font-display text-base font-bold text-gold sm:text-lg">{offer.heroOffer}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{offer.heroOfferSub}</p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <CtaLink href="/plans#configurator" event="cta_buy_license" location="hero" className="max-w-full min-h-12 text-center sm:px-8">
              {offer.buyLicense}
              <ArrowRight className="size-4" aria-hidden="true" />
            </CtaLink>
            <CtaLink href="/how-it-works#dashboard-demo" event="cta_how_it_works" location="hero" variant="ghost">
              {lang === 'es' ? 'Ver demo del dashboard' : 'See dashboard demo'}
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

          <ul className="mt-5 flex flex-wrap gap-2.5" aria-label={t.hero.eyebrow}>
            {h.chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-gold/20 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.015))] px-3.5 py-1.5 text-xs font-medium tracking-wide text-foreground/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              >
                {chip}
              </li>
            ))}
          </ul>
        </div>

        <HeroDashboardPreview />
      </div>
    </section>
  )
}
