'use client'

import { useState } from 'react'
import { ArrowRight, Check, ChevronDown, Copy, CreditCard, MessageCircle } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { WhatsAppButton } from '@/components/contact-buttons'
import { trackCta } from '@/lib/analytics'
import { buildContactMessage, telegramFor, whatsAppFor } from '@/lib/contact-message'
import { useLanguage } from '@/components/language-provider'
import { usePublicAuth } from '@/components/public-auth-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'
import { SelectionSummary } from '@/components/selection-summary'
import { WelcomeOffer } from '@/components/welcome-offer'
import { CryptoPaymentHelp } from '@/components/crypto-payment-help'
import { MULTI_CHAIN_PRICE, NETWORKS, PLAN_PRICE, POWER_MULTIPLIERS, POWER_X2_PRICE } from '@/lib/content'
import { hasSelection, quoteSelection, useSelection } from '@/lib/selection'

function Checkmark({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
        active ? 'border-gold bg-gold text-black' : 'border-white/20 text-transparent'
      }`}
    >
      <Check className="size-3" strokeWidth={3} />
    </span>
  )
}

export function Configurator({ location = 'configurator', headingAs = 'h2' }: { location?: string; headingAs?: 'h1' | 'h2' }) {
  const { t, lang } = useLanguage()
  const c = t.config
  const { email } = usePublicAuth()
  const { selection, toggleNetwork, togglePower, clear } = useSelection()
  const [explainOpen, setExplainOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const isMulti = selection.networks.includes('MULTI')
  const individualCount = isMulti ? 0 : selection.networks.length
  const hasNetwork = selection.networks.length > 0
  const price = quoteSelection(selection)
  const needsAdvisor = price.pending
  const readyToPay = hasNetwork && !needsAdvisor
  const messageInput = { lang, selection: hasNetwork ? selection : null }
  const contactMessage = buildContactMessage(messageInput)

  const copySummary = async () => {
    if (!hasNetwork) return
    try {
      await navigator.clipboard.writeText(contactMessage)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section id="configurator" className="section-rule scroll-mt-20 py-10 sm:py-24" aria-labelledby="configurator-title">
      <Container>
        <div id="configurator-title">
          <SectionHeading eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} as={headingAs} />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:gap-3">
          <span className="rounded-full border border-gold/30 bg-gold/[0.08] px-3 py-2 text-gold">01 · {lang === 'es' ? 'Elegí' : 'Choose'}</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
          <span className="rounded-full border border-white/10 px-3 py-2">02 · {lang === 'es' ? 'Revisá' : 'Review'}</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
          <span className="rounded-full border border-white/10 px-3 py-2">03 · {lang === 'es' ? 'Pagá y activá' : 'Pay & activate'}</span>
        </div>
        <div className="mt-7 grid gap-6 sm:mt-12 sm:gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div className="space-y-7 sm:space-y-10">
            <fieldset>
              <legend className="font-display text-lg font-semibold text-foreground">1. {c.networksTitle}</legend>
              <p className="mt-1 text-sm text-muted-foreground">{c.networksHint}</p>

              <ul className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3 lg:grid-cols-3">
                {NETWORKS.map((net) => {
                  const active = selection.networks.includes(net.symbol)
                  return (
                    <li key={net.key}>
                      <button
                        type="button"
                        aria-pressed={active}
                        disabled={isMulti}
                        onClick={() => toggleNetwork(net.symbol)}
                        className={`flex min-w-0 w-full items-center gap-2 rounded-2xl border p-2.5 text-left sm:gap-3 sm:p-4 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
                          active ? 'border-gold/60 bg-gold/[0.08] shadow-[0_0_0_1px_rgb(214_175_98_/_0.16),0_14px_32px_-20px_rgb(214_175_98_/_0.55)]' : 'border-white/[0.08] bg-surface/60 hover:-translate-y-0.5 hover:border-gold/30 hover:bg-white/[0.03]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="hidden size-10 shrink-0 items-center justify-center rounded-xl border text-base font-bold sm:flex"
                          style={{ color: `rgb(${net.tint})`, borderColor: `rgb(${net.tint} / 0.4)`, background: `rgb(${net.tint} / 0.1)` }}
                        >
                          {net.glyph}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-sm font-semibold text-foreground">{net.name}</span>
                          <span className="block font-mono text-xs text-muted-foreground">
                            {net.symbol} · ${PLAN_PRICE}
                            {c.perMonth}
                          </span>
                        </span>
                        <Checkmark active={active || isMulti} />
                      </button>
                    </li>
                  )
                })}
              </ul>

              <button
                type="button"
                aria-pressed={isMulti}
                onClick={() => toggleNetwork('MULTI')}
                className={`mt-3 flex w-full items-center gap-4 rounded-2xl border p-5 text-left transition-colors ${
                  isMulti
                    ? 'border-gold/70 bg-gradient-to-br from-gold/[0.16] to-gold/[0.04]'
                    : 'border-gold/30 bg-gradient-to-br from-gold/[0.08] to-transparent hover:border-gold/50'
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-bold text-foreground">{c.multiTitle}</span>
                    <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest text-gold">
                      {c.multiBadge}
                    </span>
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{c.multiText}</span>
                </span>
                <span className="font-display text-xl font-extrabold text-foreground">
                  ${MULTI_CHAIN_PRICE}
                  <span className="text-xs font-medium text-muted-foreground">{c.perMonth}</span>
                </span>
                <Checkmark active={isMulti} />
              </button>

              {individualCount >= 5 && (
                <p role="status" className="mt-3 rounded-xl border border-gold/30 bg-gold/[0.06] p-3 text-xs leading-relaxed text-foreground/90">
                  {c.multiTip}
                </p>
              )}
            </fieldset>

            <WelcomeOffer location={location} />

            <fieldset>
              <legend className="font-display text-lg font-semibold text-foreground">2. {c.powersTitle}</legend>
              <p className="mt-1 text-sm text-muted-foreground">{c.powersHint}</p>

              <ul className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3 sm:grid-cols-5">
                <li>
                  <div className="flex h-full flex-col justify-center rounded-2xl border border-white/[0.12] bg-white/[0.03] p-4">
                    <span className="font-display text-xl font-extrabold text-foreground">x1</span>
                    <span className="mt-0.5 text-xs font-medium text-gold">{c.included}</span>
                  </div>
                </li>
                {POWER_MULTIPLIERS.map((power) => {
                  const active = selection.powers.includes(power)
                  return (
                    <li key={power}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => togglePower(power)}
                        className={`flex h-full w-full flex-col rounded-2xl border p-4 text-left transition-all duration-200 ${
                          active ? 'border-gold/60 bg-gold/[0.08] shadow-[0_0_0_1px_rgb(214_175_98_/_0.16),0_14px_32px_-20px_rgb(214_175_98_/_0.55)]' : 'border-white/[0.08] bg-surface/60 hover:-translate-y-0.5 hover:border-gold/30 hover:bg-white/[0.03]'
                        }`}
                      >
                        <span className="flex items-center justify-between">
                          <span className="font-display text-xl font-extrabold text-foreground">{power}</span>
                          <Checkmark active={active} />
                        </span>
                        <span className="mt-0.5 text-xs text-muted-foreground">{power === 'x2' ? `+$${POWER_X2_PRICE}${c.perMonth}` : c.onRequest}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>

              <button
                type="button"
                aria-expanded={explainOpen}
                aria-controls="power-explain"
                onClick={() => setExplainOpen((v) => !v)}
                className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-gold hover:text-gold-light"
              >
                {explainOpen ? c.powerLess : c.powerMore}
                <ChevronDown className={`size-4 transition-transform ${explainOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {explainOpen && (
                <ul id="power-explain" className="mt-1 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {c.powerExplain.map((line) => (
                    <li key={line} className="flex gap-3">
                      <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>
          </div>

          <Reveal className="lg:sticky lg:top-24">
            <aside aria-labelledby="summary-title" className="rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/[0.08] via-surface/80 to-surface/80 p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <h3 id="summary-title" className="font-display text-lg font-bold text-foreground">
                  {c.summaryTitle}
                </h3>
                {hasSelection(selection) && (
                  <button type="button" onClick={clear} className="min-h-11 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    {c.clear}
                  </button>
                )}
              </div>

              <div className="mt-4" aria-live="polite">
                {hasNetwork ? (
                  <SelectionSummary selection={selection} />
                ) : (
                  <p className="rounded-xl border border-dashed border-white/15 p-5 text-sm leading-relaxed text-muted-foreground">{c.summaryEmpty}</p>
                )}
              </div>

              <div className="mt-5 overflow-hidden rounded-2xl border border-gold/35 bg-[linear-gradient(135deg,rgba(214,175,98,0.16),rgba(214,175,98,0.03)_55%,transparent)] px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground"><CreditCard className="size-4 text-gold" aria-hidden="true" />{lang === 'es' ? 'Método de pago' : 'Payment method'}</span>
                  <strong className="font-display text-base font-bold tracking-tight text-gold">NOWPayments</strong>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {['BTC', 'ETH', 'USDT'].map((coin) => (
                    <span key={coin} className="rounded-full border border-gold/25 bg-black/25 px-2.5 py-1 font-mono text-[0.65rem] font-semibold tracking-wide text-foreground/90">{coin}</span>
                  ))}
                  <span className="ml-auto text-[0.68rem] font-medium text-gold/90">{lang === 'es' ? 'Pago online seguro' : 'Secure online payment'}</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  {needsAdvisor
                    ? (lang === 'es' ? 'Esta selección necesita revisión comercial. No generes un pago todavía.' : 'This selection needs an advisor review. Do not send payment yet.')
                    : (lang === 'es' ? 'Pagá desde la web y activá tu licencia al confirmar el pago.' : 'Pay on the web and activate your license once payment is confirmed.')}
                </p>
              </div>

              <div className="mt-4"><CryptoPaymentHelp location="configurator" compact /></div>

              <div className="mt-5 flex flex-col gap-3">
                {readyToPay ? (
                  <CtaLink href={email ? "/dashboard#solicitud" : "/register"} event="cta_buy_license" location={location} className="min-h-12 w-full text-center">
                    {lang === 'es' ? 'Continuar al pago' : 'Continue to payment'}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </CtaLink>
                ) : needsAdvisor && hasNetwork ? (
                  <WhatsAppButton
                    href={whatsAppFor(messageInput)}
                    event="cta_configurator_whatsapp"
                    location={location}
                    label={lang === 'es' ? 'Consultar esta selección' : 'Ask about this selection'}
                  />
                ) : (
                  <a href="#configurator" aria-disabled="true" onClick={(event) => event.preventDefault()} className="btn-gold flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-full px-5 py-3 text-center text-sm font-semibold opacity-55">
                    {lang === 'es' ? 'Elegí una red para continuar' : 'Choose a network to continue'}
                  </a>
                )}
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1 text-xs">
                  <a href={whatsAppFor(messageInput)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 text-muted-foreground hover:text-gold"><MessageCircle className="size-4" aria-hidden="true" />{lang === 'es' ? 'Ayuda por WhatsApp' : 'WhatsApp support'}</a>
                  <a href={telegramFor(messageInput)} target="_blank" rel="noopener noreferrer" onClick={() => trackCta('cta_configurator_telegram', location)} className="inline-flex min-h-10 items-center text-muted-foreground hover:text-gold">Telegram</a>
                  <button
                    type="button"
                    onClick={copySummary}
                    disabled={!hasNetwork}
                    className="inline-flex min-h-10 items-center gap-1.5 text-muted-foreground transition hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                    {copied ? (lang === 'es' ? 'Copiado' : 'Copied') : (lang === 'es' ? 'Copiar resumen' : 'Copy summary')}
                  </button>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {lang === 'es'
                  ? 'La selección se conserva cuando creás tu cuenta. La licencia se activa una vez confirmado el pago.'
                  : 'Your selection is saved when you create an account. The license activates once payment is confirmed.'}
              </p>
            </aside>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
