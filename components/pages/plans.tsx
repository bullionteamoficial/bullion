'use client'

import { OfficialText } from '@/components/official-badge'
import { Check, Gauge, Layers3, ShieldCheck, Sparkles } from 'lucide-react'
import { Configurator } from '@/components/configurator'
import { CtaLink } from '@/components/cta-link'
import { FinalCta } from '@/components/final-cta'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, PageHeader, SectionHeading } from '@/components/section-heading'
import { MULTI_CHAIN_PRICE, NETWORKS, PLAN_PRICE, POWER_MULTIPLIERS, POWER_X2_PRICE } from '@/lib/content'
import { WhatsAppButton, TelegramButton } from '@/components/contact-buttons'
import { buildContactMessage, whatsAppFor, telegramFor } from '@/lib/contact-message'
import { pricingCopy } from '@/lib/pricing-copy'
import { PRICING } from '@/lib/pricing'

function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
          <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/10 text-gold">
            <Check className="size-3" strokeWidth={3} />
          </span>
          <OfficialText>{item}</OfficialText>
        </li>
      ))}
    </ul>
  )
}

function PowerPips({ count }: { count: number }) {
  return (
    <span aria-hidden="true" className="power-pips mt-4 block w-full">
      {Array.from({ length: 12 }, (_, index) => (
        <i key={index} className={index < count ? 'is-on' : undefined} />
      ))}
    </span>
  )
}

export function PlansPage() {
  const { t, lang } = useLanguage()
  const p = t.pages.plans
  const n = t.networks
  const o = pricingCopy(lang)

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} chapter="02" />

      <Configurator location="plans-configurator" />

      <section className="section-rule relative overflow-hidden py-16 sm:py-24" aria-labelledby="plans-networks">
        <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 top-0 h-80 opacity-30" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/3 size-[26rem] rounded-full bg-gold/[0.045] blur-[120px]" />
        <Container className="relative">
          <SectionHeading eyebrow="Networks" title={p.networksTitle} subtitle={p.networksText} />

          <div className="mt-11 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <Reveal className="h-full">
              <article
                data-spotlight
                className="beam-rim relative h-full overflow-hidden rounded-[2rem] bg-[linear-gradient(155deg,rgba(30,26,18,0.97),rgba(10,10,13,0.99)_60%)] p-[1px] shadow-[0_40px_100px_-52px_rgba(214,175,98,0.5)]"
              >
                <div className="relative flex h-full flex-col overflow-hidden rounded-[calc(2rem-1px)] p-6 sm:p-8">
                  <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 opacity-40" />
                  <div className="relative flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-gold">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      {o.welcomeBadge}
                    </span>
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-gold/55">01</span>
                  </div>
                  <h3 className="font-display relative mt-5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">{o.welcomeCardTitle}</h3>
                  <p key={o.welcomeCardPrice} className="price-pop font-display relative mt-3 text-[2.7rem] font-extrabold leading-none tracking-[-0.04em] text-gold-gradient sm:text-[3.1rem]">{o.welcomeCardPrice}</p>
                  <p className="relative mt-2 text-sm font-medium text-gold-light">{o.welcomeCardThen}</p>
                  <div className="relative mt-6 flex-1"><CheckList items={o.welcomeCardFeatures} /></div>
                  <p className="relative mt-5 text-xs leading-relaxed text-muted-foreground">{o.welcomeTerms}</p>
                  <CtaLink href="#configurator" event="cta_welcome_offer" location="plans-welcome-card" className="relative mt-6 w-full sm:w-fit">
                    {o.chooseFirst}
                  </CtaLink>
                </div>
              </article>
            </Reveal>
            <Reveal delay={70} className="h-full">
              <article
                data-spotlight
                className="card-premium sheen-sweep group relative flex h-full flex-col overflow-hidden rounded-[2rem] p-6 sm:p-8"
              >
                <span aria-hidden="true" className="sheen" />
                <div className="flex items-center justify-between gap-3">
                  <span className="icon-tile size-11">
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-white/30">02</span>
                </div>
                <h3 className="font-display mt-5 text-xl font-bold tracking-tight text-foreground">{o.standardTitle}</h3>
                <p className="font-display mt-2 text-[2.7rem] font-extrabold leading-none tracking-tight text-foreground">
                  {lang === 'es' ? `USD ${PRICING.network}` : `$${PRICING.network}`}
                  <span className="ml-1 font-sans text-sm font-medium tracking-normal text-muted-foreground">{n.perMonth}</span>
                </p>
                <p className="mt-2 text-sm font-medium text-muted-foreground">{n.includes}</p>
                <div className="mt-6 flex-1"><CheckList items={o.standardFeatures} /></div>
                <CtaLink href="#configurator" event="cta_configurator_register" location="plans-standard-card" variant="ghost" className="mt-6 w-full sm:w-fit">
                  {o.consultNetwork}
                </CtaLink>
              </article>
            </Reveal>
          </div>

          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {NETWORKS.map((net, i) => (
              <li key={net.key}>
                <Reveal delay={i * 40} className="h-full">
                  <article
                    data-spotlight
                    className="card-premium sheen-sweep group relative flex h-full flex-col overflow-hidden rounded-3xl p-6"
                  >
                    <span aria-hidden="true" className="sheen" />
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-px opacity-60 transition-opacity duration-200 group-hover:opacity-100"
                      style={{ background: `linear-gradient(90deg, transparent, rgb(${net.tint} / 0.7), transparent)` }}
                    />
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center rounded-2xl border text-lg font-bold transition-transform duration-300 group-hover:scale-105"
                        style={{ color: `rgb(${net.tint})`, borderColor: `rgb(${net.tint} / 0.4)`, background: `rgb(${net.tint} / 0.1)` }}
                      >
                        {net.glyph}
                      </span>
                      <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                        {net.name} <span className="ml-1 font-mono text-[0.66rem] font-normal tracking-wider text-muted-foreground">{net.symbol}</span>
                      </h3>
                    </div>
                    <p className="font-display mt-6 flex items-baseline gap-1 text-[2.1rem] font-extrabold leading-none tracking-tight text-foreground">
                      ${PLAN_PRICE}
                      <span className="font-sans text-sm font-medium tracking-normal text-muted-foreground">{n.perMonth}</span>
                    </p>
                    <p className="mt-2 text-xs font-medium text-gold">{n.includes}</p>
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{n.desc[net.key]}</p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>

          <div className="mt-5 grid gap-4 lg:grid-cols-2 lg:gap-5">
            <Reveal className="h-full">
              <div data-spotlight className="surface-panel relative h-full overflow-hidden rounded-3xl p-7 sm:p-8">
                <span className="icon-tile size-11">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-display mt-5 text-lg font-bold tracking-tight text-foreground sm:text-xl">{p.includesTitle}</h3>
                <div className="mt-5">
                  <CheckList items={p.includes} />
                </div>
              </div>
            </Reveal>

            <Reveal delay={70} className="h-full">
              <div className="gold-rim gold-wash relative h-full overflow-hidden rounded-3xl p-7 shadow-[0_34px_90px_-52px_rgba(214,175,98,0.45)] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-gold">
                    <Layers3 className="size-3.5" aria-hidden="true" />
                    {n.multi.badge}
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-foreground">{p.multiTitle}</h3>
                  <p className="font-display flex items-baseline gap-1 text-[2.1rem] font-extrabold leading-none tracking-tight text-foreground">
                    ${MULTI_CHAIN_PRICE}
                    <span className="font-sans text-sm font-medium tracking-normal text-muted-foreground">{n.perMonth}</span>
                  </p>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground"><OfficialText>{p.multiText}</OfficialText></p>
                <div className="mt-5">
                  <CheckList items={p.multiFeatures} />
                </div>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <WhatsAppButton href={whatsAppFor({ lang, selection: { networks: ['MULTI'], powers: [], welcome: false } })} location="plans-multichain" />
                  <TelegramButton href={telegramFor({ lang, selection: { networks: ['MULTI'], powers: [], welcome: false } })} message={buildContactMessage({ lang, selection: { networks: ['MULTI'], powers: [], welcome: false } })} location="plans-multichain" />
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="section-rule relative overflow-hidden bg-surface/40 py-16 sm:py-24" aria-labelledby="plans-powers">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-1/4 size-[28rem] rounded-full bg-gold/[0.05] blur-[120px]" />
        <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 opacity-30" />
        <Container className="relative">
          <SectionHeading eyebrow="Powers" title={p.powersTitle} subtitle={p.powersText} />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {(['x1', ...POWER_MULTIPLIERS] as const).map((power, i) => (
              <li key={power}>
                <Reveal delay={i * 50} className="h-full">
                  <article
                    data-spotlight
                    className={`group relative flex h-full flex-col overflow-hidden rounded-3xl p-6 ${
                      power === 'x1'
                        ? 'surface-panel'
                        : 'gold-rim border border-gold/25 bg-[linear-gradient(160deg,rgba(214,175,98,0.11),rgba(255,255,255,0.015))]'
                    }`}
                  >
                    <span aria-hidden="true" className="num-ghost right-4 top-3 text-[3rem] opacity-60">0{i + 1}</span>
                    <div className="relative flex items-center justify-between gap-2">
                      <p className="font-display text-4xl font-extrabold tracking-tight text-foreground">{power}</p>
                      <span aria-hidden="true" className={`flex size-9 items-center justify-center rounded-xl border ${power === 'x1' ? 'border-white/10 bg-white/[0.03] text-muted-foreground' : 'border-gold/30 bg-gold/10 text-gold'}`}>
                        <Gauge className="size-4" />
                      </span>
                    </div>
                    <PowerPips count={Number(power.slice(1))} />
                    <p className={`mt-3 text-[0.66rem] font-medium uppercase tracking-[0.14em] ${power === 'x1' ? 'text-muted-foreground' : 'text-gold'}`}>
                      {power === 'x1' ? n.included : power === 'x12' ? p.highest : n.additional}
                    </p>
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{p.powerCards[power]}</p>
                    {power === 'x2' && <p className="mt-3 text-sm font-bold text-gold">+${POWER_X2_PRICE}{n.perMonth}</p>}
                    {power !== 'x1' && power !== 'x2' && <p className="mt-3 text-sm font-bold text-gold">{lang === 'es' ? 'Consultar precio' : 'Price on request'}</p>}
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col gap-5 rounded-3xl border border-gold/20 bg-[linear-gradient(130deg,rgba(214,175,98,0.08),rgba(0,0,0,0.25))] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground"><OfficialText>{p.powersPricing}</OfficialText></p>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <WhatsAppButton href={whatsAppFor({ lang })} location="plans-powers" />
              <TelegramButton href={telegramFor({ lang })} message={buildContactMessage({ lang })} location="plans-powers" />
            </div>
          </div>
        </Container>
      </section>

      <FinalCta location="plans" />
    </>
  )
}
