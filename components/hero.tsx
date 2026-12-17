'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { ArrowRight, Check, Cpu, CreditCard, Gauge, Network, ShieldCheck, Sparkles } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { GoldDust } from '@/components/gold-dust'
import { useLanguage } from '@/components/language-provider'
import { pricingCopy } from '@/lib/pricing-copy'
import { CryptoPaymentHelp } from '@/components/crypto-payment-help'

export function Hero() {
  const { t, lang } = useLanguage()
  const h = t.hero
  const offer = pricingCopy(lang)
  const sectionRef = useRef<HTMLElement>(null)

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return
    const node = sectionRef.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    node.style.setProperty('--hero-rx', Math.max(-1, Math.min(1, x)).toFixed(3))
    node.style.setProperty('--hero-ry', Math.max(-1, Math.min(1, y)).toFixed(3))
  }
  const onPointerLeave = () => {
    const node = sectionRef.current
    if (!node) return
    node.style.setProperty('--hero-rx', '0')
    node.style.setProperty('--hero-ry', '0')
  }

  return (
    <section
      ref={sectionRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="hero-glow relative isolate overflow-hidden px-5 pb-16 pt-28 sm:px-8 sm:pb-20 sm:pt-32 lg:flex lg:min-h-[94svh] lg:items-center lg:pb-20 lg:pt-28"
    >
      <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 -z-10 opacity-80" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(ellipse_60%_100%_at_76%_0%,rgba(214,175,98,0.16),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-44 top-1/3 -z-10 size-[28rem] rounded-full bg-gold/[0.055] blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-px bg-[linear-gradient(90deg,transparent,rgba(214,175,98,0.42),transparent)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-55">
        <GoldDust />
      </div>

      {/* Fine vertical guides frame the hero on wide screens */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-7xl -translate-x-1/2 lg:block">
        <span className="absolute inset-y-10 left-0 w-px bg-gradient-to-b from-transparent via-white/[0.055] to-transparent" />
        <span className="absolute inset-y-10 right-0 w-px bg-gradient-to-b from-transparent via-white/[0.055] to-transparent" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 sm:gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-6">
        <div className="relative">
          <p className="eyebrow animate-enter inline-flex items-center gap-2.5 rounded-full border border-gold/25 bg-gold/[0.055] px-3.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-sm">
            <span className="pulse-dot" aria-hidden="true" />
            {h.eyebrow}
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span aria-hidden="true" className="hidden font-mono text-[0.6rem] tracking-[0.22em] text-gold/70 sm:inline">BULLION</span>
          </p>

          <h1 className="font-display animate-enter mt-6 text-balance text-[2.5rem] font-extrabold leading-[1.02] tracking-[-0.045em] text-foreground [animation-delay:70ms] sm:text-[3.35rem] lg:text-[4.05rem] xl:text-[4.4rem]">
            {h.title1}{' '}
            <span className="relative inline-block pb-1">
              <span className="text-gold-gradient">{h.title2}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 320 14"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-3 w-full max-w-md text-gold/70"
              >
                <path
                  d="M3 9.5C58 3.5 140 2.5 224 5.2c36 1.1 68 2.8 93 4.8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  className="hero-underline"
                />
              </svg>
            </span>
          </h1>

          <p className="animate-enter mt-6 max-w-xl text-pretty text-base leading-[1.72] text-muted-foreground [animation-delay:140ms] sm:text-[1.08rem]">
            {h.text}
          </p>

          {/* Welcome ticket */}
          <div className="beam-rim animate-enter mt-7 max-w-xl overflow-hidden rounded-[1.35rem] bg-[linear-gradient(115deg,rgba(30,25,16,0.92),rgba(12,12,15,0.9)_58%,rgba(10,10,13,0.86))] p-[1px] shadow-[0_28px_60px_-36px_rgba(214,175,98,0.5)] [animation-delay:200ms]">
            <div className="relative flex items-center gap-3.5 rounded-[calc(1.35rem-1px)] px-4 py-4 sm:gap-4 sm:px-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:26px_100%] opacity-60 [mask-image:linear-gradient(90deg,#000,transparent_60%)]"
              />
              <span className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl border border-gold/35 bg-gold/12 text-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_28px_-8px_rgba(214,175,98,0.65)] sm:size-12">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <div className="relative min-w-0 flex-1">
                <p className="font-display text-base font-extrabold leading-snug tracking-tight text-gold-light sm:text-lg">{offer.heroOffer}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-[0.83rem]">{offer.heroOfferSub}</p>
              </div>
              <span aria-hidden="true" className="relative hidden shrink-0 flex-col items-center gap-1 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-gold/45 sm:flex">
                <span className="h-8 w-px bg-gradient-to-b from-transparent via-gold/40 to-transparent" />
                01
              </span>
            </div>
          </div>

          <div className="animate-enter mt-7 flex flex-col gap-3 [animation-delay:260ms] sm:flex-row">
            <CtaLink href="/plans#configurator" event="cta_buy_license" location="hero" className="min-h-12 sm:px-7">
              {offer.buyLicense}
              <span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full bg-black/10 transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="size-3.5" />
              </span>
            </CtaLink>
            <CtaLink href="/how-it-works#dashboard-demo" event="cta_how_it_works" location="hero" variant="ghost" className="min-h-12 sm:px-6">
              {lang === 'es' ? 'Conocé el dashboard' : 'Explore the dashboard'}
            </CtaLink>
          </div>

          <div className="mt-6 max-w-xl">
            <CryptoPaymentHelp location="hero" compact />
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 text-xs text-muted-foreground">
            {h.micro.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <span className="flex size-4 items-center justify-center rounded-full border border-gold/25 bg-gold/10 text-gold">
                  <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <ul className="mt-5 flex flex-wrap gap-2" aria-label={t.hero.eyebrow}>
            {h.chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-white/[0.09] bg-white/[0.025] px-3 py-1.5 text-[0.72rem] font-medium tracking-wide text-foreground/80"
              >
                {chip}
              </li>
            ))}
          </ul>
        </div>

        {/* Vault observatory */}
        <div className="relative mx-auto w-full max-w-[312px] sm:max-w-[500px] lg:max-w-[620px]">
          <div className="hero-stage relative aspect-square w-full">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-display text-[5.4rem] font-extrabold tracking-[0.06em] text-white/[0.028] sm:text-[9.5rem] lg:text-[11.5rem]"
            >
              BULLION
            </span>

            {/* Rotating light beams */}
            <div aria-hidden="true" className="hero-beam absolute inset-[1%] rounded-full" />

            {/* Concentric rings */}
            <div
              aria-hidden="true"
              className="absolute inset-[8%] rounded-full border border-gold/12 bg-[radial-gradient(circle_at_50%_46%,rgba(214,175,98,0.22),rgba(214,175,98,0.05)_44%,transparent_70%)] shadow-[0_0_140px_rgba(214,175,98,0.16)]"
            />
            <div
              aria-hidden="true"
              className="orbit-sweep absolute inset-[9%] rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(238,215,154,0.22)_55deg,transparent_120deg,transparent_360deg)] blur-2xl"
            />
            <div aria-hidden="true" className="orbit-spin absolute inset-[1.5%] rounded-full border border-dashed border-gold/18" />
            <div aria-hidden="true" className="orbit-spin-reverse absolute inset-[15%] rounded-full border border-gold/[0.14]" />

            {/* Orbital dial with the six supported networks */}
            <svg aria-hidden="true" viewBox="0 0 400 400" className="orbital-dial pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(to_bottom,transparent,#000_16%,#000_86%,transparent)]">
              <defs>
                <path id="hero-orbit-text" d="M200,200 m-166,0 a166,166 0 1,1 332,0 a166,166 0 1,1 -332,0" />
              </defs>
              <circle cx="200" cy="200" r="185" fill="none" stroke="rgb(214 175 98)" strokeOpacity="0.16" strokeWidth="0.5" />
              <text fill="rgb(214 175 98)" fillOpacity="0.72" fontSize="10.2" letterSpacing="2.6">
                <textPath href="#hero-orbit-text" startOffset="0" textLength="1040" lengthAdjust="spacing">
                  BTC · ETH · SOL · LTC · DOGE · XMR · BULLION · DIGITAL MINING · BTC · ETH · SOL · LTC · DOGE · XMR · BULLION · DIGITAL MINING ·
                </textPath>
              </text>
            </svg>

            {/* Floating satellite nodes */}
            {[
              { Icon: Cpu, position: 'left-[1%] top-[31%]' },
              { Icon: Network, position: 'right-[0%] top-[25%]' },
              { Icon: ShieldCheck, position: 'right-[6%] bottom-[24%]' },
            ].map(({ Icon, position }, index) => (
              <span
                key={index}
                aria-hidden="true"
                className={`orbit-node absolute ${position} flex size-9 items-center justify-center rounded-full border border-gold/35 bg-[#0a0a0d]/88 text-gold shadow-[0_0_30px_rgba(214,175,98,0.24),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur sm:size-11`}
                style={{ animationDelay: `${index * -1.8}s` }}
              >
                <Icon className="size-4 sm:size-5" />
              </span>
            ))}

            <svg aria-hidden="true" viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full opacity-55">
              <g fill="none" stroke="rgb(214 175 98)" strokeOpacity=".3" strokeWidth=".22">
                <path d="M5 35 L23 35 L32 46 M95 29 L76 29 L68 42 M91 76 L74 76 L65 65" />
              </g>
              <g fill="rgb(238 215 154)">
                <circle cx="5" cy="35" r=".8" />
                <circle cx="23" cy="35" r=".8" />
                <circle cx="95" cy="29" r=".8" />
                <circle cx="76" cy="29" r=".8" />
                <circle cx="91" cy="76" r=".8" />
                <circle cx="74" cy="76" r=".8" />
              </g>
            </svg>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[16%] bg-[radial-gradient(closest-side,rgba(214,175,98,0.24)_0%,rgba(214,175,98,0.09)_42%,transparent_100%)] blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[14%] top-[6%] size-[46%] rounded-full bg-[radial-gradient(closest-side,rgba(255,226,160,0.14),transparent)] blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[22%] bottom-[2%] h-[7%] rounded-[100%] bg-[radial-gradient(closest-side,rgba(214,175,98,0.3),transparent)] blur-xl"
            />

            <div className="float-slow absolute inset-0 flex items-center justify-center">
              <Image
                src="/images/bullion-mask-transparent.png"
                alt={h.maskAlt}
                width={514}
                height={713}
                priority
                sizes="(min-width: 1024px) 480px, (min-width: 640px) 400px, 290px"
                className="h-[88%] w-auto select-none [filter:drop-shadow(0_0_22px_rgba(255,220,143,0.26))_drop-shadow(0_0_60px_rgba(214,175,98,0.16))_drop-shadow(0_30px_40px_rgba(0,0,0,0.65))]"
              />
            </div>

            {/* Glass HUD cards */}
            <div
              aria-hidden="true"
              className="hero-hud hero-hud-a absolute -left-2 top-[9%] hidden items-center gap-2.5 rounded-2xl px-3 py-2.5 md:flex lg:-left-6"
            >
              <span className="flex size-8 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
                <Network className="size-4" />
              </span>
              <span>
                <span className="block font-mono text-[0.52rem] uppercase tracking-[0.2em] text-gold/70">
                  {lang === 'es' ? 'Redes' : 'Networks'}
                </span>
                <span className="mt-0.5 block font-display text-sm font-extrabold leading-none text-foreground">BTC · ETH · SOL</span>
              </span>
            </div>

            <div
              aria-hidden="true"
              className="hero-hud hero-hud-b absolute -right-2 bottom-[21%] hidden items-center gap-2.5 rounded-2xl px-3 py-2.5 md:flex lg:-right-5"
            >
              <span className="flex size-8 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
                <Gauge className="size-4" />
              </span>
              <span>
                <span className="block font-mono text-[0.52rem] uppercase tracking-[0.2em] text-gold/70">
                  {lang === 'es' ? 'Power incluido' : 'Power included'}
                </span>
                <span className="mt-0.5 flex items-center gap-2">
                  <span className="font-display text-sm font-extrabold leading-none text-foreground">x1</span>
                  <span className="power-pips w-16">
                    {Array.from({ length: 12 }, (_, index) => (
                      <i key={index} className={index === 0 ? 'is-on' : undefined} />
                    ))}
                  </span>
                </span>
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-[1%] mx-auto flex w-fit items-center gap-2.5 rounded-full border border-white/10 bg-[#0a0a0d]/85 px-3.5 py-2 text-[0.68rem] font-medium text-foreground/85 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md">
              <span className="inline-flex items-center gap-1.5 text-gold">
                <CreditCard className="size-3.5" aria-hidden="true" />
                NOWPayments
              </span>
              <span aria-hidden="true" className="h-3 w-px bg-white/15" />
              <span className="font-mono text-[0.62rem] tracking-wide text-muted-foreground">BTC · ETH · USDT</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
