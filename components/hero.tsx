'use client'

import Image from 'next/image'
import { ArrowRight, Check, Cpu, Network, ShieldCheck } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { pricingCopy } from '@/lib/pricing-copy'
import { CryptoPaymentHelp } from '@/components/crypto-payment-help'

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
            <CtaLink href="/plans#configurator" event="cta_buy_license" location="hero" className="sm:px-8">
              {offer.buyLicense}
              <ArrowRight className="size-4" aria-hidden="true" />
            </CtaLink>
            <CtaLink href="/how-it-works#dashboard-demo" event="cta_how_it_works" location="hero" variant="ghost">
              {lang === 'es' ? 'Ver demo del dashboard' : 'View dashboard demo'}
            </CtaLink>
          </div>

          <div className="mt-5 max-w-xl"><CryptoPaymentHelp location="hero" compact /></div>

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

        <div className="pointer-events-none absolute -right-16 top-16 isolate flex w-[82%] items-center justify-center opacity-35 [mask-image:linear-gradient(to_bottom,#000_55%,transparent_95%)] sm:-right-10 sm:top-14 sm:w-[66%] sm:opacity-45 lg:pointer-events-auto lg:relative lg:right-auto lg:top-auto lg:mx-auto lg:-mr-4 lg:w-full lg:opacity-100 lg:[mask-image:none]">
          <div className="relative aspect-square w-full max-w-[300px] sm:max-w-[520px] lg:max-w-[610px]">
            <div aria-hidden="true" className="absolute inset-[8%] rounded-full border border-gold/10 bg-[radial-gradient(circle_at_50%_48%,rgba(214,175,98,.17),rgba(214,175,98,.035)_42%,transparent_70%)] shadow-[0_0_100px_rgba(214,175,98,.12)]" />
            <div aria-hidden="true" className="absolute inset-[3%] rounded-full border border-dashed border-gold/15 [animation:spin_42s_linear_infinite]" />
            <div aria-hidden="true" className="absolute inset-[17%] rounded-full border border-gold/10 [animation:spin_30s_linear_infinite_reverse]" />
            {[
              { Icon: Cpu, position: 'left-[2%] top-[30%]' },
              { Icon: Network, position: 'right-[1%] top-[24%]' },
              { Icon: ShieldCheck, position: 'right-[7%] bottom-[22%]' },
            ].map(({ Icon, position }, index) => (
              <span key={index} aria-hidden="true" className={`absolute ${position} flex size-9 items-center justify-center rounded-full border border-gold/25 bg-black/75 text-gold shadow-[0_0_24px_rgba(214,175,98,.14)] sm:size-11`}>
                <Icon className="size-4 sm:size-5" />
              </span>
            ))}
            <svg aria-hidden="true" viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full opacity-45">
              <g fill="none" stroke="rgb(214 175 98)" strokeOpacity=".28" strokeWidth=".22">
                <path d="M5 35 L23 35 L32 46 M95 29 L76 29 L68 42 M91 76 L74 76 L65 65" />
              </g>
              <g fill="rgb(214 175 98)"><circle cx="5" cy="35" r=".8"/><circle cx="23" cy="35" r=".8"/><circle cx="95" cy="29" r=".8"/><circle cx="76" cy="29" r=".8"/><circle cx="91" cy="76" r=".8"/><circle cx="74" cy="76" r=".8"/></g>
            </svg>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[16%] bg-[radial-gradient(closest-side,rgba(214,175,98,0.26)_0%,rgba(214,175,98,0.10)_42%,transparent_100%)] blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[14%] top-[6%] size-[46%] rounded-full bg-[radial-gradient(closest-side,rgba(255,226,160,0.14),transparent)] blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[22%] bottom-[2%] h-[7%] rounded-[100%] bg-[radial-gradient(closest-side,rgba(214,175,98,0.28),transparent)] blur-xl"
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
                sizes="(min-width: 1024px) 480px, (min-width: 640px) 400px, 290px"
                className="h-[91%] w-auto select-none [filter:drop-shadow(0_0_22px_rgba(255,220,143,0.24))_drop-shadow(0_0_60px_rgba(214,175,98,0.14))_drop-shadow(0_30px_40px_rgba(0,0,0,0.65))]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
