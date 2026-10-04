'use client'

import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { TELEGRAM_URL, type Lang } from '@/lib/content'

export function BullionWordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="relative inline-block h-3.5 w-5 [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]"
        style={{ backgroundImage: 'linear-gradient(135deg, #f7e3a6 0%, #d4ab5a 50%, #8b6a26 100%)' }}
      />
      <span className="font-display text-[0.95rem] font-extrabold tracking-[0.32em] text-foreground">BULLION</span>
    </span>
  )
}

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLanguage()
  const options: Lang[] = ['en', 'es']
  return (
    <div className={`flex items-center font-mono text-xs tracking-widest ${className}`} role="group" aria-label="Language">
      {options.map((code, i) => (
        <span key={code} className="flex items-center">
          {i > 0 && <span className="mx-2 text-white/20" aria-hidden="true">|</span>}
          <button
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            className={`uppercase transition-colors hover:text-gold-light ${
              lang === code ? 'text-gold' : 'text-muted-foreground'
            }`}
          >
            {code}
          </button>
        </span>
      ))}
    </div>
  )
}

export function Navbar() {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { href: '#how-it-works', label: t.nav.howItWorks },
    { href: '#networks', label: t.nav.networks },
    { href: '#powers', label: t.nav.powers },
    { href: '#pricing', label: t.nav.pricing },
    { href: '#faq', label: t.nav.faq },
  ]

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'border-b border-white/[0.07] bg-background/85 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" aria-label="BULLION" onClick={() => setOpen(false)}>
          <BullionWordmark />
        </a>

        <ul className="hidden items-center gap-9 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-6 lg:flex">
          <LanguageToggle />
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-foreground/80 transition-colors hover:text-foreground"
          >
            {t.nav.login}
          </a>
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold rounded-full px-5 py-2 text-sm font-semibold"
          >
            {t.nav.createAccount}
          </a>
        </div>

        <button
          type="button"
          className="-mr-2 inline-flex size-10 items-center justify-center rounded-md text-foreground lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={`grid overflow-hidden transition-[grid-template-rows] duration-300 lg:hidden ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="flex flex-col px-5 pb-2 sm:px-8">
            {links.map((link) => (
              <li key={link.href} className="border-t border-white/[0.06]">
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex py-4 font-display text-lg text-foreground"
                  tabIndex={open ? 0 : -1}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 border-t border-white/[0.06] px-5 pb-6 pt-5 sm:px-8">
            <LanguageToggle className="mb-2" />
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              className="btn-ghost rounded-full py-3 text-center text-sm font-medium"
            >
              {t.nav.login}
            </a>
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              className="btn-gold rounded-full py-3 text-center text-sm font-semibold"
            >
              {t.nav.createAccount}
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
