'use client'

import { InstallApp } from '@/components/install-app'
import { OfficialText } from '@/components/official-badge'
import Link from 'next/link'
import { useLanguage } from '@/components/language-provider'
import { BullionWordmark } from '@/components/navbar'
import { TELEGRAM_URL } from '@/lib/content'
import { TELEGRAM_ES_CHANNEL_URL } from '@/lib/telegram-channel'
import { whatsAppFor } from '@/lib/contact-message'

const linkClass = 'inline-flex py-1 text-sm text-muted-foreground transition-colors hover:text-gold-light'

export function Footer() {
  const { t, lang } = useLanguage()
  const f = t.footer
  const whatsapp = whatsAppFor({ lang })

  return (
    <footer className="border-t border-white/[0.07] bg-surface/60 px-5 pb-28 pt-14 sm:px-8 lg:pb-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" aria-label="BULLION">
              <BullionWordmark />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">{f.tagline}</p>
          </div>

          <nav aria-label={f.product}>
            <h2 className="eyebrow mb-4">{f.product}</h2>
            <ul>
              <li><Link className={linkClass} href="/how-it-works">{t.nav.howItWorks}</Link></li>
              <li><Link className={linkClass} href="/plans">{t.nav.plans}</Link></li>
              <li><Link className={linkClass} href="/before-you-start">{t.nav.before}</Link></li>
              <li><Link className={linkClass} href="/medicion">{lang === 'es' ? 'Medición y privacidad' : 'Analytics & privacy'}</Link></li>
            </ul>
          </nav>

          <nav aria-label={f.support}>
            <h2 className="eyebrow mb-4">{f.support}</h2>
            <ul>
              <li><Link className={linkClass} href="/help">{t.nav.help}</Link></li>
              <li><Link className={linkClass} href={lang === 'es' ? '/academy/es' : '/academy/en'}>BULLION Academy</Link></li>
              <li><Link className={linkClass} href="/contact">{t.nav.contact}</Link></li>
              <li>
                <a className={linkClass} href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                  <OfficialText focusable={false}>{f.bullionTeam}</OfficialText>
                </a>
              </li>
              <li><a className={linkClass} href={TELEGRAM_ES_CHANNEL_URL} target="_blank" rel="noopener noreferrer">{lang === 'es' ? 'Canal de anuncios en español' : 'Spanish announcements channel'}</a></li>
              {whatsapp ? <li><a className={linkClass} href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></li> : null}
            </ul>
          </nav>

          <nav aria-label={f.account}>
            <h2 className="eyebrow mb-4">{f.account}</h2>
            <ul>
              <li><Link className={linkClass} href="/register">{t.nav.createAccount}</Link></li>
              <li><Link className={linkClass} href="/login">{t.nav.login}</Link></li>
              <li><InstallApp className={`${linkClass} items-center gap-2 text-left`} /></li>
            </ul>
          </nav>
        </div>

        <div className="gold-line mt-12" />
        <div className="mt-8 flex flex-col gap-3 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>{f.rights}</p>
          <p className="max-w-xl md:text-right">{f.disclaimer}</p>
        </div>
      </div>
    </footer>
  )
}
