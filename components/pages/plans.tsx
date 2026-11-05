'use client'

import { OfficialText } from '@/components/official-badge'
import { Check } from 'lucide-react'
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
import { Sparkles } from 'lucide-react'

function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
          <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
          <OfficialText>{item}</OfficialText>
        </li>
      ))}
    </ul>
  )
}

export function PlansPage() {
  const { t, lang } = useLanguage()
  const p = t.pages.plans
  const n = t.networks
  const o = pricingCopy(lang)

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <Configurator location="plans-configurator" />

      <section className="py-16 sm:py-20" aria-labelledby="plans-networks">
        <Container>
          <h2 id="plans-networks" className="font-display text-2xl font-bold text-foreground">
            {p.networksTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground"><OfficialText>{p.networksText}</OfficialText></p>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <article className="flex flex-col rounded-2xl border border-gold/40 bg-gradient-to-br from-gold/[0.14] via-gold/[0.05] to-transparent p-6">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-widest text-gold">
                <Sparkles className="size-3.5" aria-hidden="true" />
                {o.welcomeBadge}
              </span>
              <h3 className="font-display mt-4 text-xl font-bold text-foreground">{o.welcomeCardTitle}</h3>
              <p className="font-display mt-2 text-3xl font-extrabold text-foreground">{o.welcomeCardPrice}</p>
              <p className="mt-1 text-sm font-medium text-gold">{o.welcomeCardThen}</p>
              <div className="mt-5 flex-1"><CheckList items={o.welcomeCardFeatures} /></div>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{o.welcomeTerms}</p>
              <CtaLink href="#configurator" event="cta_welcome_offer" location="plans-welcome-card" className="mt-5 w-full sm:w-fit">
                {o.chooseFirst}
              </CtaLink>
            </article>
            <article className="flex flex-col rounded-2xl border border-white/[0.1] bg-surface/60 p-6">
              <h3 className="font-display text-xl font-bold text-foreground">{o.standardTitle}</h3>
              <p className="font-display mt-2 text-3xl font-extrabold text-foreground">
                {lang === 'es' ? `USD ${PRICING.network}` : `$${PRICING.network}`}
                <span className="text-sm font-medium text-muted-foreground">{n.perMonth}</span>
              </p>
              <div className="mt-5 flex-1"><CheckList items={o.standardFeatures} /></div>
              <CtaLink href="#configurator" event="cta_configurator_register" location="plans-standard-card" variant="ghost" className="mt-5 w-full sm:w-fit">
                {o.consultNetwork}
              </CtaLink>
            </article>
          </div>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {NETWORKS.map((net, i) => (
              <li key={net.key}>
                <Reveal delay={i * 40} className="h-full">
                  <article className="card-premium flex h-full flex-col rounded-2xl p-6">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-11 items-center justify-center rounded-xl border text-lg font-bold"
                        style={{ color: `rgb(${net.tint})`, borderColor: `rgb(${net.tint} / 0.4)`, background: `rgb(${net.tint} / 0.1)` }}
                      >
                        {net.glyph}
                      </span>
                      <h3 className="font-display text-lg font-semibold text-foreground">
                        {net.name} <span className="ml-1 font-mono text-xs font-normal text-muted-foreground">{net.symbol}</span>
                      </h3>
                    </div>
                    <p className="mt-5 font-display text-3xl font-extrabold text-foreground">
                      ${PLAN_PRICE}
                      <span className="text-sm font-medium text-muted-foreground">{n.perMonth}</span>
                    </p>
                    <p className="mt-1 text-xs font-medium text-gold">{n.includes}</p>
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{n.desc[net.key]}</p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.08] bg-surface/60 p-7">
              <h3 className="font-display text-base font-semibold text-foreground">{p.includesTitle}</h3>
              <div className="mt-4">
                <CheckList items={p.includes} />
              </div>
            </div>

            <div className="rounded-2xl border border-gold/35 bg-gradient-to-br from-gold/[0.12] via-gold/[0.04] to-transparent p-7">
              <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-widest text-gold">
                {n.multi.badge}
              </span>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl font-bold text-foreground">{p.multiTitle}</h3>
                <p className="font-display text-3xl font-extrabold text-foreground">
                  ${MULTI_CHAIN_PRICE}
                  <span className="text-sm font-medium text-muted-foreground">{n.perMonth}</span>
                </p>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground"><OfficialText>{p.multiText}</OfficialText></p>
              <div className="mt-5">
                <CheckList items={p.multiFeatures} />
              </div>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <WhatsAppButton href={whatsAppFor({ lang, selection: { networks: ['MULTI'], powers: [], welcome: false } })} location="plans-multichain" />
                <TelegramButton href={telegramFor({ lang, selection: { networks: ['MULTI'], powers: [], welcome: false } })} message={buildContactMessage({ lang, selection: { networks: ['MULTI'], powers: [], welcome: false } })} location="plans-multichain" />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="section-rule bg-surface/40 py-16 sm:py-20" aria-labelledby="plans-powers">
        <Container>
          <SectionHeading eyebrow="Powers" title={p.powersTitle} subtitle={p.powersText} />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {(['x1', ...POWER_MULTIPLIERS] as const).map((power, i) => (
              <li key={power}>
                <Reveal delay={i * 50} className="h-full">
                  <article
                    className={`flex h-full flex-col rounded-2xl border p-6 ${
                      power === 'x1' ? 'border-white/[0.12] bg-white/[0.03]' : 'border-gold/30 bg-gold/[0.06]'
                    }`}
                  >
                    <p className="font-display text-4xl font-extrabold text-foreground">{power}</p>
                    <p className={`mt-1 text-xs font-medium uppercase tracking-wider ${power === 'x1' ? 'text-muted-foreground' : 'text-gold'}`}>
                      {power === 'x1' ? n.included : power === 'x12' ? p.highest : n.additional}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{p.powerCards[power]}</p>
                    {power === 'x2' && <p className="mt-3 text-sm font-bold text-gold">+${POWER_X2_PRICE}{n.perMonth}</p>}
                    {power !== 'x1' && power !== 'x2' && <p className="mt-3 text-sm font-bold text-gold">{lang === 'es' ? 'Consultar precio' : 'Price on request'}</p>}
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground"><OfficialText>{p.powersPricing}</OfficialText></p>
            <div className="flex flex-col gap-2 sm:flex-row">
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
