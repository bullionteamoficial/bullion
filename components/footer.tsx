'use client'

import { useLanguage } from '@/components/language-provider'
import { BullionWordmark } from '@/components/navbar'
import { TELEGRAM_URL } from '@/lib/content'

const linkClass = 'text-sm text-muted-foreground transition-colors hover:text-gold-light'

export function Footer() {
  const { t, lang, setLang } = useLanguage()
  const f = t.footer

  return (
    <footer className="border-t border-white/[0.07] bg-surface/60 px-5 pb-10 pt-16 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <a href="#top" aria-label="BULLION">
              <BullionWordmark />
            </a>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">{f.tagline}</p>
          </div>

          <nav aria-label={f.product}>
            <h3 className="eyebrow mb-5">{f.product}</h3>
            <ul className="space-y-3">
              <li><a className={linkClass} href="#how-it-works">{t.nav.howItWorks}</a></li>
              <li><a className={linkClass} href="#powers">{t.nav.powers}</a></li>
              <li><a className={linkClass} href="#networks">{t.nav.networks}</a></li>
              <li><a className={linkClass} href="#pricing">{t.nav.pricing}</a></li>
              <li><a className={linkClass} href="#faq">{t.nav.faq}</a></li>
            </ul>
          </nav>

          <nav aria-label={f.company}>
            <h3 className="eyebrow mb-5">{f.company}</h3>
            <ul className="space-y-3">
              <li><a className={linkClass} href="#top">{f.about}</a></li>
              <li><a className={linkClass} href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">{f.contact}</a></li>
              <li><a className={linkClass} href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">{f.support}</a></li>
            </ul>
          </nav>

          <nav aria-label={f.legal}>
            <h3 className="eyebrow mb-5">{f.legal}</h3>
            <ul className="space-y-3">
              <li><a className={linkClass} href="#top">{f.terms}</a></li>
              <li><a className={linkClass} href="#top">{f.privacy}</a></li>
              <li><a className={linkClass} href="#top">{f.risk}</a></li>
            </ul>
          </nav>

          <div>
            <h3 className="eyebrow mb-5">{f.community}</h3>
            <ul className="space-y-3">
              <li><a className={linkClass} href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">{f.telegram}</a></li>
            </ul>
            <h3 className="eyebrow mb-5 mt-8">{f.language}</h3>
            <ul className="space-y-3">
              <li>
                <button type="button" onClick={() => setLang('en')} aria-pressed={lang === 'en'} className={`${linkClass} ${lang === 'en' ? '!text-gold' : ''}`}>
                  English
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setLang('es')} aria-pressed={lang === 'es'} className={`${linkClass} ${lang === 'es' ? '!text-gold' : ''}`}>
                  Español
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="gold-line mt-14" />
        <div className="mt-8 flex flex-col gap-3 text-xs text-muted-foreground/80 md:flex-row md:items-center md:justify-between">
          <p>{f.rights}</p>
          <p className="max-w-xl md:text-right">{f.disclaimer}</p>
        </div>
      </div>
    </footer>
  )
}
