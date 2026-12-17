'use client'

import { useState } from 'react'
import { ArrowRight, Check, ChevronDown, Copy, CreditCard, Layers3, MessageCircle, ShieldCheck } from 'lucide-react'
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
      className={`flex size-5 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color,box-shadow,transform] duration-200 ${
        active
          ? 'scale-105 border-gold bg-gold text-black shadow-[0_0_18px_rgba(214,175,98,0.4)]'
          : 'border-white/20 text-transparent group-hover:border-gold/45'
      }`}
    >
      <Check className="size-3" strokeWidth={3} />
    </span>
  )
}

function PowerPips({ count }: { count: number }) {
  return (
    <span aria-hidden="true" className="power-pips mt-3 block w-full">
      {Array.from({ length: 12 }, (_, index) => (
        <i key={index} className={index < count ? 'is-on' : undefined} />
      ))}
    </span>
  )
}

const coinTint: Record<string, string> = {
  BTC: '#f7931a',
  ETH: '#9a8cf5',
  CARD: '#5da9e9',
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

  const steps = [
    { n: '01', label: lang === 'es' ? 'Elegí' : 'Choose', done: hasNetwork, active: !hasNetwork },
    { n: '02', label: lang === 'es' ? 'Revisá' : 'Review', done: hasNetwork && !readyToPay, active: hasNetwork && !readyToPay },
    { n: '03', label: lang === 'es' ? 'Pagá y activá' : 'Pay & activate', done: false, active: readyToPay },
  ]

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
    <section id="configurator" className="section-rule relative isolate scroll-mt-20 overflow-hidden py-16 sm:py-24" aria-labelledby="configurator-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-16 -z-10 size-[30rem] rounded-full bg-gold/[0.05] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 bottom-24 -z-10 size-[26rem] rounded-full bg-gold/[0.035] blur-[110px]"
      />
      <Container>
        <div id="configurator-title">
          <SectionHeading eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} as={headingAs} />
        </div>

        {/* Progress rail */}
        <ol
          className="mt-8 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-1.5 text-[0.68rem] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] sm:inline-grid sm:w-auto sm:grid-cols-[auto_auto_auto] sm:gap-0 sm:rounded-full sm:p-1 sm:text-xs"
          aria-label={lang === 'es' ? 'Pasos de compra' : 'Purchase steps'}
        >
          {steps.map((step, index) => (
            <li key={step.n} className="flex items-center">
              <span
                aria-current={step.active ? 'step' : undefined}
                className={`inline-flex min-h-9 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-center font-semibold transition-colors sm:w-auto sm:px-3.5 ${
                  step.active
                    ? 'bg-gold text-[#171208] shadow-[0_8px_20px_-10px_rgba(214,175,98,0.65)]'
                    : step.done
                      ? 'text-gold-light'
                      : 'text-muted-foreground'
                }`}
              >
                {step.done ? (
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                ) : (
                  <span className="font-mono text-[0.62rem] tracking-[0.08em]">{step.n}</span>
                )}
                <span className="hidden sm:inline">·</span>
                {step.label}
              </span>
              {index < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={`mx-1 hidden h-px w-5 transition-colors sm:block lg:w-8 ${
                    step.done ? 'bg-gold/60' : 'bg-white/12'
                  }`}
                />
              ) : null}
            </li>
          ))}
        </ol>

        <div className="mt-8 grid gap-8 sm:mt-11 lg:grid-cols-[1.35fr_1fr] lg:items-start lg:gap-10">
          <div className="space-y-10 sm:space-y-12">
            <fieldset>
              <legend className="flex items-center gap-3 font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                <span className="font-mono text-sm font-medium text-gold/70">1.</span>
                {c.networksTitle}
              </legend>
              <p className="mt-1.5 max-w-2xl pl-0 text-sm leading-relaxed text-muted-foreground">{c.networksHint}</p>

              <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
                {NETWORKS.map((net) => {
                  const active = selection.networks.includes(net.symbol)
                  return (
                    <li key={net.key}>
                      <button
                        type="button"
                        aria-pressed={active}
                        disabled={isMulti}
                        onClick={() => toggleNetwork(net.symbol)}
                        className={`group relative flex min-w-0 w-full items-center gap-2 overflow-hidden rounded-2xl border p-2.5 text-left transition-[border-color,background-color,transform,box-shadow] duration-200 disabled:cursor-not-allowed disabled:opacity-40 sm:gap-3 sm:p-4 ${
                          active
                            ? 'border-gold/65 bg-[linear-gradient(135deg,rgba(214,175,98,0.16),rgba(214,175,98,0.035))] shadow-[0_0_0_1px_rgba(214,175,98,0.16),0_18px_36px_-24px_rgba(214,175,98,0.6)]'
                            : 'border-white/[0.08] bg-[linear-gradient(180deg,rgba(255,255,255,0.035),rgba(255,255,255,0.012))] hover:-translate-y-0.5 hover:border-gold/30 hover:bg-white/[0.04]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                          style={{ background: `linear-gradient(90deg, transparent, rgb(${net.tint} / 0.65), transparent)` }}
                        />
                        <span
                          aria-hidden="true"
                          className="flex size-8 shrink-0 items-center justify-center rounded-xl border text-sm font-bold sm:size-10 sm:text-base"
                          style={{ color: `rgb(${net.tint})`, borderColor: `rgb(${net.tint} / 0.4)`, background: `rgb(${net.tint} / 0.1)` }}
                        >
                          {net.glyph}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-display text-sm font-semibold text-foreground">{net.name}</span>
                          <span className="block whitespace-nowrap font-mono text-[0.6rem] tracking-tight text-muted-foreground sm:text-xs sm:tracking-normal">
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
                className={`group relative mt-3 flex w-full items-center gap-3 overflow-hidden rounded-2xl border p-4 text-left transition-[border-color,background-color,transform,box-shadow] duration-200 sm:gap-4 sm:p-5 ${
                  isMulti
                    ? 'border-gold/70 bg-[linear-gradient(120deg,rgba(214,175,98,0.2),rgba(214,175,98,0.05)_55%,rgba(255,255,255,0.015))] shadow-[0_20px_45px_-28px_rgba(214,175,98,0.55)]'
                    : 'border-gold/25 bg-[linear-gradient(120deg,rgba(214,175,98,0.085),rgba(214,175,98,0.015)_55%,transparent)] hover:-translate-y-0.5 hover:border-gold/45'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="hidden size-10 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold sm:flex"
                >
                  <Layers3 className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-bold text-foreground">{c.multiTitle}</span>
                    <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-gold">
                      {c.multiBadge}
                    </span>
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{c.multiText}</span>
                </span>
                <span className="shrink-0 text-right font-display text-lg font-extrabold text-foreground sm:text-xl">
                  ${MULTI_CHAIN_PRICE}
                  <span className="block text-[0.65rem] font-medium text-muted-foreground sm:inline sm:text-xs">{c.perMonth}</span>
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
              <legend className="flex items-center gap-3 font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                <span className="font-mono text-sm font-medium text-gold/70">2.</span>
                {c.powersTitle}
              </legend>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">{c.powersHint}</p>

              <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-5">
                <li>
                  <div className="relative flex h-full flex-col justify-center overflow-hidden rounded-2xl border border-gold/25 bg-[linear-gradient(160deg,rgba(214,175,98,0.11),rgba(255,255,255,0.02))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                    <span className="font-display text-2xl font-extrabold text-foreground">x1</span>
                    <span className="mt-0.5 text-xs font-medium text-gold">{c.included}</span>
                    <PowerPips count={1} />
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
                        className={`group flex h-full w-full flex-col rounded-2xl border p-4 text-left transition-[border-color,background-color,transform,box-shadow] duration-200 ${
                          active
                            ? 'border-gold/65 bg-[linear-gradient(135deg,rgba(214,175,98,0.16),rgba(214,175,98,0.035))] shadow-[0_0_0_1px_rgba(214,175,98,0.16),0_18px_36px_-24px_rgba(214,175,98,0.6)]'
                            : 'border-white/[0.08] bg-[linear-gradient(180deg,rgba(255,255,255,0.035),rgba(255,255,255,0.012))] hover:-translate-y-0.5 hover:border-gold/30 hover:bg-white/[0.04]'
                        }`}
                      >
                        <span className="flex items-center justify-between">
                          <span className="font-display text-2xl font-extrabold text-foreground">{power}</span>
                          <Checkmark active={active} />
                        </span>
                        <span className="mt-1 text-xs text-muted-foreground">
                          {power === 'x2' ? `+$${POWER_X2_PRICE}${c.perMonth}` : c.onRequest}
                        </span>
                        <PowerPips count={Number(power.slice(1))} />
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
                className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-gold transition-colors hover:text-gold-light"
              >
                {explainOpen ? c.powerLess : c.powerMore}
                <ChevronDown className={`size-4 transition-transform duration-200 ${explainOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {explainOpen && (
                <ul id="power-explain" className="mt-1 space-y-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm leading-relaxed text-muted-foreground">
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
            <aside
              aria-labelledby="summary-title"
              className="beam-rim relative overflow-hidden rounded-[1.9rem] bg-[linear-gradient(160deg,rgba(26,23,16,0.98),rgba(10,10,13,0.99)_58%)] p-[1px] shadow-[0_40px_100px_-50px_rgba(214,175,98,0.5)]"
            >
              <div className="relative overflow-hidden rounded-[calc(1.9rem-1px)] p-5 sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-20 size-48 rounded-full bg-gold/10 blur-3xl"
                />
                <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-x-0 top-0 h-40 opacity-35" />
                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-gold/65">
                        {lang === 'es' ? 'Tu selección' : 'Your selection'}
                      </p>
                      <h3 id="summary-title" className="mt-1 font-display text-xl font-bold tracking-tight text-foreground">
                        {c.summaryTitle}
                      </h3>
                    </div>
                    {hasSelection(selection) && (
                      <button
                        type="button"
                        onClick={clear}
                        className="min-h-11 rounded-full border border-white/10 px-3 text-xs text-muted-foreground transition-colors hover:border-gold/30 hover:text-foreground"
                      >
                        {c.clear}
                      </button>
                    )}
                  </div>

                  <div className="mt-4" aria-live="polite">
                    {hasNetwork ? (
                      <div className="rounded-2xl border border-white/[0.08] bg-black/25 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                        <SelectionSummary selection={selection} />
                      </div>
                    ) : (
                      <p className="rounded-2xl border border-dashed border-gold/20 bg-black/20 p-5 text-sm leading-relaxed text-muted-foreground">
                        {c.summaryEmpty}
                      </p>
                    )}
                  </div>

                  <div className="gold-rim mt-4 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,rgba(214,175,98,0.17),rgba(214,175,98,0.04)_55%,rgba(255,255,255,0.015))] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground">
                        <CreditCard className="size-4 text-gold" aria-hidden="true" />
                        {lang === 'es' ? 'Método de pago' : 'Payment method'}
                      </span>
                      <strong className="font-display text-base font-extrabold tracking-tight text-gold-light">NOWPayments</strong>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {['BTC', 'ETH', 'CARD'].map((coin) => (
                        <span
                          key={coin}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-2.5 py-1 font-mono text-[0.64rem] font-semibold tracking-wide text-foreground/90"
                        >
                          <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: coinTint[coin] }} />
                          {coin}
                        </span>
                      ))}
                      <span className="ml-auto inline-flex items-center gap-1 text-[0.66rem] font-medium text-gold/90">
                        <ShieldCheck className="size-3.5" aria-hidden="true" />
                        {lang === 'es' ? 'Pago online seguro' : 'Secure online payment'}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                      {needsAdvisor
                        ? lang === 'es'
                          ? 'Esta selección necesita revisión comercial. No generes un pago todavía.'
                          : 'This selection needs an advisor review. Do not send payment yet.'
                        : lang === 'es'
                          ? 'Pagá desde la web y activá tu licencia al confirmar el pago.'
                          : 'Pay on the web and activate your license once payment is confirmed.'}
                    </p>
                  </div>

                  <div className="mt-4">
                    <CryptoPaymentHelp location="configurator" compact />
                  </div>

                  <div className="mt-5 flex flex-col gap-3">
                    {readyToPay ? (
                      <CtaLink href={email ? "/dashboard#solicitud" : "/register"} event="cta_buy_license" location={location} className="min-h-12 w-full text-center">
                        {lang === 'es' ? 'Continuar al pago' : 'Continue to payment'}
                        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                      </CtaLink>
                    ) : needsAdvisor && hasNetwork ? (
                      <WhatsAppButton
                        href={whatsAppFor(messageInput)}
                        event="cta_configurator_whatsapp"
                        location={location}
                        label={lang === 'es' ? 'Consultar esta selección' : 'Ask about this selection'}
                      />
                    ) : (
                      <a
                        href="#configurator"
                        aria-disabled="true"
                        onClick={(event) => event.preventDefault()}
                        className="btn-gold flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-full px-5 py-3 text-center text-sm font-semibold opacity-55"
                      >
                        {lang === 'es' ? 'Elegí una red para continuar' : 'Choose a network to continue'}
                      </a>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-white/[0.07] pt-3 text-xs">
                      <a
                        href={whatsAppFor(messageInput)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 text-muted-foreground transition-colors hover:text-gold"
                      >
                        <MessageCircle className="size-4" aria-hidden="true" />
                        {lang === 'es' ? 'Ayuda por WhatsApp' : 'WhatsApp support'}
                      </a>
                      <a
                        href={telegramFor(messageInput)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackCta('cta_configurator_telegram', location)}
                        className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-gold"
                      >
                        Telegram
                      </a>
                      <button
                        type="button"
                        onClick={copySummary}
                        disabled={!hasNetwork}
                        className="inline-flex min-h-11 items-center gap-1.5 text-muted-foreground transition hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                        {copied ? (lang === 'es' ? 'Copiado' : 'Copied') : (lang === 'es' ? 'Copiar resumen' : 'Copy summary')}
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                    <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-gold/70" aria-hidden="true" />
                    {lang === 'es'
                      ? 'La selección se conserva cuando creás tu cuenta. La licencia se activa una vez confirmado el pago.'
                      : 'Your selection is saved when you create an account. The license activates once payment is confirmed.'}
                  </p>
                </div>
              </div>
            </aside>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
