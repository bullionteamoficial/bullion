'use client'

import { InstallApp } from '@/components/install-app'
import { OfficialText } from '@/components/official-badge'
import Link from 'next/link'
import { ArrowUp, ArrowUpRight, ShieldCheck } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { BullionWordmark } from '@/components/navbar'
import { TelegramIcon, WhatsAppIcon } from '@/components/contact-buttons'
import { TELEGRAM_URL } from '@/lib/content'
import { TELEGRAM_ES_CHANNEL_URL } from '@/lib/telegram-channel'
import { whatsAppFor } from '@/lib/contact-message'

const linkClass =
  'link-underline group inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground transition-colors duration-150 hover:text-gold-light'

export function Footer() {
  const { t, lang } = useLanguage()
  const f = t.footer
  const whatsapp = whatsAppFor({ lang })

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.07] bg-[#060609] px-5 pb-28 pt-0 sm:px-8 lg:pb-10">
      <div aria-hidden="true" className="hairline-x absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-24 size-[28rem] rounded-full bg-gold/[0.06] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-1/3 size-[24rem] rounded-full bg-gold/[0.035] blur-[110px]"
      />
      <div className="bg-grid-fade pointer-events-none absolute inset-x-0 top-0 h-72 opacity-35" aria-hidden="true" />
      <span aria-hidden="true" className="footer-watermark">
        BULLION
      </span>

      <div className="relative mx-auto max-w-7xl">
        {/* Top rail */}
        <div className="flex flex-col gap-4 border-b border-white/[0.065] py-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="BULLION" className="inline-flex min-h-11 items-center rounded-xl">
              <BullionWordmark />
            </Link>
            <span aria-hidden="true" className="hidden h-5 w-px bg-white/10 sm:block" />
            <span className="hidden items-center gap-2 text-xs text-muted-foreground sm:inline-flex">
              <ShieldCheck className="size-3.5 text-gold" aria-hidden="true" />
              {lang === 'es' ? 'Sitio oficial de BULLION' : 'Official BULLION website'}
            </span>
          </div>
          <a
            href="#main"
            className="btn-ghost inline-flex min-h-11 w-fit items-center gap-2 rounded-full px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground/85"
          >
            <ArrowUp className="size-3.5 text-gold" aria-hidden="true" />
            {lang === 'es' ? 'Volver arriba' : 'Back to top'}
          </a>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.95fr_0.8fr] lg:gap-8">
          <div className="max-w-sm">
            <p className="font-display text-[1.55rem] font-extrabold leading-[1.16] tracking-[-0.03em] text-foreground sm:text-[1.75rem]">
              {lang === 'es' ? (
                <>
                  Infraestructura de minería digital,
                  <span className="text-gold-gradient"> creada para la próxima era.</span>
                </>
              ) : (
                <>
                  Digital mining infrastructure,
                  <span className="text-gold-gradient"> built for the next era.</span>
                </>
              )}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{f.tagline}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="meta-chip">
                <span className="size-1 rounded-full bg-gold" />
                BTC · ETH · USDT
              </span>
              <span className="meta-chip">NOWPayments</span>
            </div>
          </div>

          <nav aria-label={f.product}>
            <h2 className="eyebrow mb-4 flex items-center gap-2">
              <span aria-hidden="true" className="h-px w-4 bg-gold/60" />
              {f.product}
            </h2>
            <ul className="space-y-0.5">
              <li><Link className={linkClass} href="/how-it-works">{t.nav.howItWorks}<ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-70" aria-hidden="true" /></Link></li>
              <li><Link className={linkClass} href="/plans">{t.nav.plans}<ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-70" aria-hidden="true" /></Link></li>
              <li><Link className={linkClass} href="/before-you-start">{t.nav.before}<ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-70" aria-hidden="true" /></Link></li>
              <li><Link className={linkClass} href={`/academy/${lang}`}>BULLION Academy<span aria-hidden="true" className="rounded-full border border-gold/30 px-1.5 py-0.5 font-mono text-[0.55rem] uppercase tracking-wider text-gold/70">Free</span></Link></li>
              <li><Link className={linkClass} href="/medicion">{lang === 'es' ? 'Medición y privacidad' : 'Analytics & privacy'}</Link></li>
            </ul>
          </nav>

          <nav aria-label={f.support}>
            <h2 className="eyebrow mb-4 flex items-center gap-2">
              <span aria-hidden="true" className="h-px w-4 bg-gold/60" />
              {f.support}
            </h2>
            <ul className="space-y-0.5">
              <li><Link className={linkClass} href="/help">{t.nav.help}<ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-70" aria-hidden="true" /></Link></li>
              <li><Link className={linkClass} href="/contact">{t.nav.contact}<ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-70" aria-hidden="true" /></Link></li>
              <li>
                <a className={linkClass} href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                  <TelegramIcon className="size-3.5 text-gold/80" />
                  <OfficialText focusable={false}>{f.bullionTeam}</OfficialText>
                </a>
              </li>
              <li>
                <a className={linkClass} href={TELEGRAM_ES_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
                  <TelegramIcon className="size-3.5 text-gold/80" />
                  {lang === 'es' ? 'Canal de anuncios en español' : 'Spanish announcements channel'}
                </a>
              </li>
              {whatsapp ? (
                <li>
                  <a className={linkClass} href={whatsapp} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-3.5 text-gold/80" />
                    WhatsApp
                  </a>
                </li>
              ) : null}
            </ul>
          </nav>

          <nav aria-label={f.account}>
            <h2 className="eyebrow mb-4 flex items-center gap-2">
              <span aria-hidden="true" className="h-px w-4 bg-gold/60" />
              {f.account}
            </h2>
            <ul className="space-y-0.5">
              <li><Link className={linkClass} href="/register">{t.nav.createAccount}<ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-70" aria-hidden="true" /></Link></li>
              <li><Link className={linkClass} href="/login">{t.nav.login}<ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-70" aria-hidden="true" /></Link></li>
              <li><InstallApp className={`${linkClass} items-center gap-2 text-left`} /></li>
            </ul>
            <div className="mt-6 hidden rounded-2xl border border-gold/15 bg-gold/[0.035] p-4 lg:block">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-gold/70">BullionTeam</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {lang === 'es'
                  ? 'Soporte opcional por WhatsApp y Telegram para planes, pagos y cuenta.'
                  : 'Optional WhatsApp and Telegram support for plans, payments and your account.'}
              </p>
            </div>
          </nav>
        </div>

        <div className="relative border-t border-white/[0.075] pt-7">
          <div className="flex flex-col gap-4 text-xs leading-relaxed text-muted-foreground md:flex-row md:items-start md:justify-between">
            <p className="shrink-0 font-mono text-[0.65rem] uppercase tracking-[0.14em]">{f.rights}</p>
            <p className="flex max-w-xl items-start gap-2 md:text-right">
              <span className="mt-1.5 hidden size-1 shrink-0 rotate-45 bg-gold/70 md:block" aria-hidden="true" />
              <span>{f.disclaimer}</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
