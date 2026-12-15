'use client'

import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { AccountStatusBanner, type BannerState } from '@/components/license-welcome'
import { BullionWordmark, LanguageToggle } from '@/components/navbar'
import { RequestAccessPanel } from '@/components/request-access-panel'
import { CryptoCheckoutPanel } from '@/components/crypto-checkout-panel'
import { NETWORKS, POWER_MULTIPLIERS, PLAN_PRICE, MULTI_CHAIN_PRICE, POWER_X2_PRICE } from '@/lib/content'
import { quoteSelection, useSelection } from '@/lib/selection'
import { money } from '@/lib/pricing'
import { pricingCopy } from '@/lib/pricing-copy'
import { WelcomeOffer } from '@/components/welcome-offer'
import { ContactButtons } from '@/components/contact-buttons'
import { buildContactMessage, telegramFor, whatsAppFor } from '@/lib/contact-message'
import type { MyAccess } from '@/lib/supabase/my-access'
import type { ContactPrefs } from '@/lib/supabase/contact-prefs'

export function LicenseRequired({
  email,
  access,
  notice,
  contactPrefs,
  cryptoCheckoutEnabled = false,
  welcomeAllowed = null,
}: {
  email?: string
  access?: MyAccess | null
  notice?: string
  contactPrefs?: ContactPrefs | null
  cryptoCheckoutEnabled?: boolean
  welcomeAllowed?: boolean | null
}) {
  const { lang } = useLanguage()
  const { selection, toggleNetwork, togglePower, clear } = useSelection()
  const pc = pricingCopy(lang)
  const state: BannerState = access && access.access_state !== 'active' ? access.access_state : 'none'
  const pending = state === 'pending' || state === 'approved'
  const multi = selection.networks.includes('MULTI')
  const chosen = selection.networks.length > 0
  const q = quoteSelection(selection, welcomeAllowed === true)
  const messageInput = { lang, selection, email, requestId: contactPrefs?.latest_request_id }
  const whatsapp = whatsAppFor(messageInput)
  const telegram = telegramFor(messageInput)
  const telegramMessage = buildContactMessage(messageInput)

  const c = lang === 'es' ? {
    eyebrow: 'ACTIVACIÓN DE LICENCIA',
    title: 'Elegí tu licencia y empezá a minar.',
    description: 'Las configuraciones con precio público se compran directamente. Si no se muestra un precio, enviá la selección para cotizar.',
    networks: '01 — Elegí tus Networks',
    powers: '02 — Seleccioná tus Powers',
    multi: 'Multi-Chain · las 6 Networks',
    include: 'Power x1 incluido',
    additional: 'Adicional',
    quote: 'Consultar precio',
    summary: 'Tu selección mensual',
    estimate: 'Importe de referencia',
    choose: 'Seleccioná una Network para continuar',
    ready: '03 — Consultá esta configuración',
    note: 'Las configuraciones sin precio público se cotizan por separado. No envíes ningún pago hasta recibir las instrucciones correspondientes.',
    contact: '¿Necesitás ayuda?',
    clear: 'Borrar selección',
    start: 'Configurar mi licencia',
    request: 'Solicitar cotización',
    pending: 'Ver estado de mi cotización',
    month: '/mes',
    all: 'Todas las Networks',
  } : {
    eyebrow: 'LICENSE ACTIVATION',
    title: 'Choose your license and start mining.',
    description: 'Publicly priced configurations are purchased directly. If no price is shown, submit the selection for a quote.',
    networks: '01 — Choose your Networks',
    powers: '02 — Select your Powers',
    multi: 'Multi-Chain · all 6 Networks',
    include: 'Power x1 included',
    additional: 'Add-on',
    quote: 'Price on request',
    summary: 'Your monthly selection',
    estimate: 'Reference amount',
    choose: 'Choose a Network to continue',
    ready: '03 — Ask about this configuration',
    note: 'Configurations without a public price are quoted separately. Do not send payment until you receive the applicable instructions.',
    contact: 'Need help?',
    clear: 'Clear selection',
    start: 'Configure my license',
    request: 'Request a quote',
    pending: 'View quote status',
    month: '/month',
    all: 'All Networks',
  }
  const target = pending ? '#solicitud' : chosen ? '#solicitud' : '#configurar'
  const actionLabel = cryptoCheckoutEnabled && !pending ? (lang === 'es' ? 'Comprar licencia' : 'Buy license') : c.request

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-white/[0.08]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" aria-label="BULLION"><BullionWordmark /></Link>
          <LanguageToggle />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-32 pt-8 sm:pb-20 sm:pt-12">
        <section className="relative overflow-hidden rounded-3xl border border-gold/20 bg-[radial-gradient(ellipse_at_85%_0%,rgb(214_175_98_/_0.16),transparent_65%)] px-6 py-8 sm:px-10 sm:py-10">
          <p className="eyebrow">{c.eyebrow}</p>
          <h1 className="font-display mt-4 max-w-3xl text-balance text-3xl font-extrabold leading-tight text-foreground sm:text-5xl">{c.title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">{cryptoCheckoutEnabled && !pending ? (lang === 'es' ? 'Configurá tu licencia, elegí la moneda y la red en NOWPayments y recibí acceso después de verificar tu transferencia.' : 'Configure your license, choose a currency and network with NOWPayments, and get access once your transfer is verified.') : c.description}</p>
          {email ? <p className="mt-4 break-all text-xs text-gold/80">{email}</p> : null}
          <a className="btn-gold mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold" href={target}>
            {pending ? c.pending : chosen ? actionLabel : c.start}<ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </section>

        <div className="mt-5"><AccountStatusBanner state={state} expiresAt={access?.license_expires_at} /></div>

        {!pending ? (
          <section id="configurar" className="mt-8 scroll-mt-24 space-y-7">
            <div className="grid gap-7 lg:grid-cols-[1.35fr_0.85fr]">
              <div className="space-y-7">
                <fieldset className="card-premium card-static rounded-2xl p-5 sm:p-7">
                  <legend className="sr-only">{c.networks}</legend>
                  <h2 className="font-display text-xl font-bold text-foreground">{c.networks}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">USD {PLAN_PRICE} {c.month} · {c.include}</p>
                  <div className="mt-5 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:grid-cols-3">
                    {NETWORKS.map(n => {
                      const active = multi || selection.networks.includes(n.symbol)
                      return (
                        <button key={n.symbol} type="button" disabled={multi} aria-pressed={active}
                          onClick={() => toggleNetwork(n.symbol)}
                          className={['flex min-h-20 items-start justify-between gap-2 rounded-xl border p-3 text-left transition disabled:opacity-65',
                            active ? 'border-gold/70 bg-gold/[0.09]' : 'border-white/10 bg-white/[0.02] hover:border-gold/40'].join(' ')}>
                          <span><span className="block text-sm font-semibold">{n.name}</span><span className="mt-1 block text-xs text-muted-foreground">{n.symbol}</span></span>
                          {active ? <Check className="size-4 shrink-0 text-gold" aria-hidden="true" /> : null}
                        </button>
                      )
                    })}
                  </div>
                  <button type="button" aria-pressed={multi} onClick={() => toggleNetwork('MULTI')}
                    className={['mt-3 flex w-full flex-col items-start justify-between gap-3 rounded-xl border p-4 text-left min-[360px]:flex-row min-[360px]:items-center',
                      multi ? 'border-gold/70 bg-gold/[0.12]' : 'border-gold/30 bg-gold/[0.04] hover:border-gold/60'].join(' ')}>
                    <span><span className="block font-semibold">{c.multi}</span><span className="text-xs text-muted-foreground">{c.all}</span></span>
                    <span className="shrink-0 font-display text-lg font-bold text-gold">USD {MULTI_CHAIN_PRICE}</span>
                  </button>
                </fieldset>

                {welcomeAllowed && <WelcomeOffer location="license-required" />}

                <fieldset className="card-premium card-static rounded-2xl p-5 sm:p-7">
                  <legend className="sr-only">{c.powers}</legend>
                  <h2 className="font-display text-xl font-bold text-foreground">{c.powers}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{c.include}</p>
                  <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {POWER_MULTIPLIERS.map(p => {
                      const active = selection.powers.includes(p)
                      return (
                        <button key={p} type="button" aria-pressed={active} onClick={() => togglePower(p)}
                          className={['rounded-xl border px-3 py-4 text-left transition',
                            active ? 'border-gold/70 bg-gold/[0.09]' : 'border-white/10 bg-white/[0.02] hover:border-gold/40'].join(' ')}>
                          <span className="flex items-center justify-between font-display text-xl font-bold">{p}{active ? <Check className="size-4 text-gold" /> : null}</span>
                          <span className="mt-2 block text-xs text-muted-foreground">{p === 'x2' ? '+USD ' + POWER_X2_PRICE + c.month : c.quote}</span>
                        </button>
                      )
                    })}
                  </div>
                </fieldset>
              </div>
              <aside className="h-fit rounded-2xl border border-gold/30 bg-surface p-6 lg:sticky lg:top-20">
                <h2 className="font-display text-lg font-bold">{c.summary}</h2>
                {chosen ? (
                  <>
                    <p className="mt-5 text-sm text-muted-foreground">{multi ? 'Multi-Chain' : selection.networks.join(' · ')}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Power x1{selection.powers.length ? ' + ' + selection.powers.join(' + ') : ''}</p>
                    <p className="mt-5 text-xs text-muted-foreground">{q.pending ? pc.knownFirstMonth : pc.firstMonth}</p>
                    <p className="mt-1 font-display text-3xl font-extrabold">{money(q.firstMonth, lang)}</p>
                    {q.firstMonth !== q.renewal ? <p className="mt-2 text-sm text-muted-foreground">{pc.renewal}: <span className="font-semibold text-foreground">{money(q.renewal, lang)}{pc.perMonth}</span></p> : null}
                    {q.welcomeApplied ? <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{pc.renewalNote}</p> : null}
                    {q.pending ? <p className="mt-2 text-xs text-gold">+ {c.quote} ({[...(q.x2Pending ? ['x2'] : []), ...q.quotedPowers].join(' / ')})</p> : null}
                    <a href="#solicitud" className="btn-gold mt-6 flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold">
                      {actionLabel}<ArrowRight className="size-4" />
                    </a>
                    <button type="button" onClick={clear} className="mt-3 w-full text-xs text-muted-foreground hover:text-foreground">{c.clear}</button>
                  </>
                ) : <p className="mt-5 text-sm text-muted-foreground">{c.choose}</p>}
                  <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-muted-foreground">{cryptoCheckoutEnabled && !pending ? (lang === 'es' ? 'Solo se aceptan compras con precio definido. Las potencias sin precio público requieren asistencia. La oferta Welcome se aplica a tu primera Network si cumplís las condiciones.' : 'Only fixed-price purchases are eligible. Unpriced power options require assistance. Welcome can be purchased for your first Network if eligible.') : c.note}</p>
              </aside>
            </div>
          </section>
        ) : null}

        <section id="solicitud" className="mt-8 scroll-mt-24">
          <h2 className="mb-5 font-display text-2xl font-bold">{cryptoCheckoutEnabled && !pending ? (lang === 'es' ? '03 — Comprá tu licencia' : '03 — Buy your license') : c.ready}</h2>
          <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_0.65fr]">
            {cryptoCheckoutEnabled && !pending
              ? <CryptoCheckoutPanel welcomeAllowed={welcomeAllowed} />
              : <RequestAccessPanel access={access ?? null} notice={notice} email={email} contactPrefs={contactPrefs} />}
            <aside className="rounded-2xl border border-white/10 bg-surface p-6">
              <h3 className="font-display text-lg font-bold">{c.contact}</h3>
              <ContactButtons location="license-required" whatsappHref={whatsapp} telegramHref={telegram} telegramMessage={telegramMessage} className="mt-5 !flex-col" />
            </aside>
          </div>
        </section>
        <nav aria-label="BULLION" className="mt-10 flex gap-4 text-sm text-muted-foreground">
          <Link href="/plans" className="hover:text-gold">{lang === 'es' ? 'Ver planes' : 'See plans'}</Link>
          <Link href="/" className="hover:text-gold">{lang === 'es' ? 'Volver al inicio' : 'Home'}</Link>
        </nav>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-background/95 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-sm sm:hidden">
        <a href={target} className="btn-gold flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold">
          {pending ? c.pending : chosen ? actionLabel : c.start}<ArrowRight className="size-4"/>
        </a>
      </div>
    </div>
  )
}
