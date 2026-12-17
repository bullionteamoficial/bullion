'use client'

import { OfficialText } from '@/components/official-badge'
import { CtaLink } from '@/components/cta-link'
import { WhatsAppButton, TelegramButton } from '@/components/contact-buttons'
import { useLanguage } from '@/components/language-provider'
import { pricingCopy } from '@/lib/pricing-copy'
import { Container } from '@/components/section-heading'
import { CryptoPaymentHelp } from '@/components/crypto-payment-help'
import { Reveal } from '@/components/reveal'
import { ArrowRight, ShieldCheck } from 'lucide-react'

export function FinalCta({ location = 'final' }: { location?: string }) {
  const { t, lang } = useLanguage()
  const buyLabel = pricingCopy(lang).buyLicense
  return (
    <section className="section-rule hero-glow relative isolate overflow-hidden py-24 sm:py-32" aria-labelledby="final-title">
      <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <span
        aria-hidden="true"
        className="watermark-word pointer-events-none absolute left-1/2 top-1/2 -z-10 hidden -translate-x-1/2 -translate-y-1/2 text-[13rem] opacity-70 sm:block lg:text-[19rem]"
      >
        BULLION
      </span>
      {/* Rotating vault rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 hidden size-[36rem] -translate-x-1/2 -translate-y-1/2 [animation:pub-orbit-spin_90s_linear_infinite] sm:block lg:size-[46rem]"
      >
        <svg viewBox="0 0 400 400" className="size-full">
          <circle cx="200" cy="200" r="198" fill="none" stroke="rgb(214 175 98)" strokeOpacity="0.14" />
          <circle cx="200" cy="200" r="172" fill="none" stroke="rgb(214 175 98)" strokeOpacity="0.32" strokeDasharray="2 12" strokeLinecap="round" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <circle
              key={angle}
              cx={200 + Math.cos((angle * Math.PI) / 180) * 172}
              cy={200 + Math.sin((angle * Math.PI) / 180) * 172}
              r="3"
              fill="#0b0b0f"
              stroke="#d6af62"
              strokeWidth="1.2"
            />
          ))}
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-gold/[0.18] [animation:pub-orbit-spin_60s_linear_infinite_reverse] sm:size-[32rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(214,175,98,0.17),transparent)] blur-2xl sm:size-[32rem]"
      />

      <Container className="relative">
        <Reveal>
          <div className="beam-rim relative mx-auto max-w-4xl overflow-hidden rounded-[2.25rem] bg-[linear-gradient(155deg,rgba(27,24,18,0.94),rgba(9,9,12,0.97)_58%)] p-[1px] shadow-[0_50px_130px_-60px_rgba(214,175,98,0.55)]">
            <div className="relative overflow-hidden rounded-[calc(2.25rem-1px)] px-5 py-10 text-center sm:px-12 sm:py-14">
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-24 -top-24 size-64 rounded-full bg-gold/10 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -right-24 size-72 rounded-full bg-gold/[0.08] blur-3xl"
              />

              <div className="relative">
                <p className="eyebrow inline-flex items-center justify-center gap-2.5 rounded-full border border-gold/25 bg-gold/[0.06] px-3.5 py-1.5">
                  <span className="pulse-dot" aria-hidden="true" />
                  BULLION
                  <span aria-hidden="true" className="h-3 w-px bg-gold/30" />
                  <span className="font-mono text-[0.6rem] tracking-[0.2em] text-gold/70">ACCESS</span>
                </p>
                <h2
                  id="final-title"
                  className="font-display mx-auto mt-6 max-w-3xl text-balance text-[2.15rem] font-extrabold leading-[1.04] tracking-[-0.04em] text-foreground sm:text-[3.1rem] lg:text-[3.6rem]"
                >
                  <OfficialText>{t.final.title}</OfficialText>
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-[1.0625rem]">
                  <OfficialText>{t.final.text}</OfficialText>
                </p>
                <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
                  <CtaLink href="/plans#configurator" event="cta_buy_license" location={location} className="min-h-12 max-w-full text-center sm:px-8">
                    {buyLabel}
                    <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                  </CtaLink>
                  <CtaLink href="/how-it-works" event="cta_how_it_works" location={location} variant="ghost" className="min-h-12">
                    {lang === 'es' ? 'Cómo funciona' : 'How it works'}
                  </CtaLink>
                </div>
                <div className="mx-auto mt-8 max-w-xl text-left">
                  <CryptoPaymentHelp location={location} compact />
                </div>
                <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck className="size-3.5 text-gold" aria-hidden="true" />
                    {lang === 'es' ? 'Canales oficiales de atención' : 'Official support channels'}
                  </span>
                  <span aria-hidden="true" className="hidden h-4 w-px bg-white/10 sm:block" />
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <WhatsAppButton location={location} />
                    <TelegramButton location={location} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
