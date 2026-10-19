'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogOut, Menu, UserRound, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { useLanguage } from '@/components/language-provider'
import { InstallApp } from '@/components/install-app'
import { trackCta } from '@/lib/analytics'
import type { Lang } from '@/lib/content'

export function BullionWordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="relative inline-block h-3.5 w-5 [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]"
        style={{ backgroundImage: 'linear-gradient(135deg, #f4e1a8 0%, #d6af62 50%, #8c6d2c 100%)' }}
      />
      <span className="font-display text-[0.95rem] font-extrabold tracking-[0.32em] text-foreground">BULLION</span>
    </span>
  )
}

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useLanguage()
  const options: Lang[] = ['en', 'es']
  return (
    <div className={`flex items-center font-mono text-xs tracking-widest ${className}`} role="group" aria-label={t.nav.language}>
      {options.map((code, i) => (
        <span key={code} className="flex items-center">
          {i > 0 && (
            <span className="mx-2 text-white/20" aria-hidden="true">
              |
            </span>
          )}
          <button
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            className={`py-2 uppercase transition-colors hover:text-gold-light ${lang === code ? 'text-gold' : 'text-muted-foreground'}`}
          >
            {code}
          </button>
        </span>
      ))}
    </div>
  )
}

export function Navbar({ initialEmail }: { initialEmail: string | null }) {
  const router = useRouter()
  const [email, setEmail] = useState(initialEmail)
  useEffect(() => {
    setEmail(initialEmail)
  }, [initialEmail])
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])
  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) return
    setEmail(null)
    setOpen(false)
    router.replace('/')
    router.refresh()
  }
  const accountLabel = email ? email.split('@')[0] : ''
  const { t } = useLanguage()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const links = [
    { href: '/how-it-works', label: t.nav.howItWorks },
    { href: '/plans', label: t.nav.plans },
    { href: '/before-you-start', label: t.nav.before },
    { href: '/help', label: t.nav.help },
    { href: '/contact', label: t.nav.contact },
  ]

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? 'border-b border-white/[0.07] bg-background/85 shadow-[0_10px_30px_-20px_rgb(0_0_0_/_0.9)] backdrop-blur-xl'
          : 'border-b border-transparent'
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="BULLION" onClick={() => setOpen(false)}>
          <BullionWordmark />
        </Link>

        <ul className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={pathname === link.href ? 'page' : undefined}
                className={`relative py-2 text-sm transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-300 hover:text-foreground hover:after:scale-x-100 ${
                  pathname === link.href ? 'text-foreground after:scale-x-100' : 'text-muted-foreground after:scale-x-0'
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-6 lg:flex">
          <LanguageToggle />
          {email ? (
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/[0.08] px-3 py-2 text-sm text-foreground hover:border-gold/60" title={email}>
                <span className="flex size-7 items-center justify-center rounded-full bg-gold/20 text-gold"><UserRound className="size-4" /></span>
                <span className="max-w-32 truncate">{accountLabel}</span>
                <span className="text-gold">· Dashboard</span>
              </Link>
              <button type="button" onClick={signOut} aria-label="Cerrar sesión" title="Cerrar sesión" className="rounded-full p-2 text-muted-foreground hover:text-foreground"><LogOut className="size-4" /></button>
            </div>
          ) : (
            <>
              <Link href="/login" onClick={() => trackCta('cta_login', 'navbar')} className="text-sm text-foreground/80 transition-colors hover:text-foreground">{t.nav.login}</Link>
              <Link href="/register" onClick={() => trackCta('cta_create_account', 'navbar')} className="btn-gold rounded-full px-5 py-2 text-sm font-semibold">{t.nav.createAccount}</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-md text-foreground lg:hidden"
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
                <Link
                  href={link.href}
                  className="flex py-4 font-display text-lg text-foreground"
                  tabIndex={open ? 0 : -1}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 border-t border-white/[0.06] px-5 pb-6 pt-5 sm:px-8">
            <LanguageToggle className="mb-2" />
            {email ? (
              <>
                <Link href="/dashboard" tabIndex={open ? 0 : -1} className="btn-gold flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"><UserRound className="size-4" />{accountLabel} · Dashboard</Link>
                <button type="button" tabIndex={open ? 0 : -1} onClick={signOut} className="btn-ghost flex items-center justify-center gap-2 rounded-full py-3 text-sm font-medium"><LogOut className="size-4" />Cerrar sesión</button>
              </>
            ) : (
              <>
                <Link href="/login" tabIndex={open ? 0 : -1} className="btn-ghost rounded-full py-3 text-center text-sm font-medium">{t.nav.login}</Link>
                <Link href="/register" tabIndex={open ? 0 : -1} onClick={() => trackCta('cta_create_account', 'mobile-menu')} className="btn-gold rounded-full py-3 text-center text-sm font-semibold">{t.nav.createAccount}</Link>
              </>
            )}
            <InstallApp className="btn-ghost flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-medium" />
            
          </div>
        </div>
      </div>
    </header>
  )
}
