'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LogOut, Menu, Sparkles, UserRound, X } from 'lucide-react'
import { supabase } from '@/lib/supabase/client'
import { usePublicAuth } from '@/components/public-auth-provider'
import { useLanguage } from '@/components/language-provider'
import { InstallApp } from '@/components/install-app'
import { trackCta } from '@/lib/analytics'
import type { Lang } from '@/lib/content'

export function BullionWordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="relative flex size-8 shrink-0 items-center justify-center rounded-[0.65rem] border border-gold/30 bg-[linear-gradient(145deg,rgba(214,175,98,0.22),rgba(214,175,98,0.04))] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_8px_20px_-12px_rgba(214,175,98,0.6)]"
      >
        <span
          className="inline-block h-3.5 w-[1.15rem] [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]"
          style={{ backgroundImage: 'linear-gradient(135deg, #f7e7b6 0%, #d6af62 50%, #8c6d2c 100%)' }}
        />
        <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-gold-light shadow-[0_0_8px_2px_rgba(214,175,98,0.55)]" />
      </span>
      <span className="font-display text-[0.95rem] font-extrabold tracking-[0.3em] text-foreground">BULLION</span>
    </span>
  )
}

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useLanguage()
  const router = useRouter()
  const pathname = usePathname()
  const options: Lang[] = ['en', 'es']
  return (
    <div
      className={`inline-flex items-center rounded-full border border-white/10 bg-white/[0.035] p-0.5 font-mono text-[0.68rem] tracking-[0.14em] ${className}`}
      role="group"
      aria-label={t.nav.language}
    >
      {options.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => {
            if (pathname === '/es' || pathname === '/en' || pathname === '/es/' || pathname === '/en/') {
              router.push(`/${code}/`)
              return
            }
            setLang(code)
          }}
          aria-pressed={lang === code}
          className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-2.5 uppercase transition-all duration-200 ${
            lang === code
              ? 'bg-gold/15 text-gold shadow-[inset_0_0_0_1px_rgba(214,175,98,0.3)]'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  )
}

export function Navbar() {
  const router = useRouter()
  const { email, ready: sessionReady } = usePublicAuth()
  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) return
    setOpen(false)
    router.replace('/')
    router.refresh()
  }
  const accountLabel = email ? email.split('@')[0] : ''
  const { t } = useLanguage()
  const pathname = usePathname()
  const localePrefix = pathname?.match(/^\/(es|en)(?=\/|$)/)?.[0] ?? ''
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

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  const links = [
    { href: `${localePrefix}/how-it-works`, label: t.nav.howItWorks },
    { href: `${localePrefix}/plans`, label: t.nav.plans },
    { href: `${localePrefix}/before-you-start`, label: t.nav.before },
    { href: `${localePrefix}/help`, label: t.nav.help },
    { href: `${localePrefix}/contact`, label: t.nav.contact },
  ]

  const shell = scrolled || open

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[padding] duration-300 ${shell ? 'pt-2 sm:pt-3' : 'pt-0'}`}>
      <div className="mx-auto max-w-7xl px-3 sm:px-5">
        <nav
          aria-label="Primary"
          className={`relative flex h-16 items-center justify-between gap-4 rounded-2xl px-3 transition-[background-color,border-color,box-shadow,padding] duration-300 sm:px-4 ${
            shell
              ? 'nav-shell-scrolled border'
              : 'border border-transparent bg-transparent'
          }`}
        >
          <Link href={localePrefix ? `${localePrefix}/` : '/'} aria-label="BULLION" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center rounded-xl">
            <BullionWordmark />
          </Link>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {links.map((link) => {
              const active = pathname === link.href
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`nav-link-pill inline-flex min-h-11 items-center rounded-full px-3.5 py-2 text-sm transition-colors duration-200 ${
                      active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="hidden items-center gap-3 lg:flex">
            <LanguageToggle />
            <span aria-hidden="true" className="h-5 w-px bg-white/10" />
            {!sessionReady ? (
              <span aria-hidden="true" className="h-10 w-36 rounded-full bg-white/[0.04]" />
            ) : email ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/30 bg-gold/[0.08] px-3 py-1.5 text-sm text-foreground transition-colors hover:border-gold/60"
                  title={email}
                >
                  <span className="flex size-7 items-center justify-center rounded-full bg-gold/20 text-gold">
                    <UserRound className="size-4" />
                  </span>
                  <span className="max-w-32 truncate">{accountLabel}</span>
                  <span className="text-gold">· Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  className="inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
                >
                  <LogOut className="size-4" />
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => trackCta('cta_login', 'navbar')}
                  className="inline-flex min-h-11 items-center rounded-full px-2 text-sm text-foreground/80 transition-colors hover:text-gold-light"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/register"
                  onClick={() => trackCta('cta_create_account', 'navbar')}
                  className="btn-gold inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                >
                  {t.nav.createAccount}
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-foreground transition-colors hover:border-gold/35 hover:bg-gold/10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </nav>

        <div
          id="mobile-menu"
          aria-hidden={!open}
          inert={!open ? true : undefined}
          className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 lg:hidden ${
            open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="min-h-0 max-h-[calc(100dvh-5.75rem)] overflow-y-auto overscroll-contain">
            <div className="glass-panel mt-2 overflow-hidden rounded-2xl">
              <div aria-hidden="true" className="hairline-x" />
              <ul className="flex flex-col p-2">
                {links.map((link, index) => {
                  const active = pathname === link.href
                  return (
                    <li key={link.href} className="border-b border-white/[0.055] last:border-b-0">
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className={`flex min-h-13 items-center justify-between rounded-xl px-3 py-3.5 font-display text-lg transition-colors ${
                          active ? 'bg-gold/[0.07] text-gold-light' : 'text-foreground hover:bg-white/[0.03] hover:text-gold-light'
                        }`}
                        tabIndex={open ? 0 : -1}
                      >
                        <span className="flex items-center gap-3">
                          <span aria-hidden="true" className="font-mono text-[0.6rem] tracking-[0.16em] text-gold/50">0{index + 1}</span>
                          {link.label}
                        </span>
                        {active ? <span aria-hidden="true" className="size-1.5 rounded-full bg-gold shadow-[0_0_10px_2px_rgba(214,175,98,0.55)]" /> : null}
                      </Link>
                    </li>
                  )
                })}
              </ul>
              <div className="flex flex-col gap-3 border-t border-white/[0.07] bg-black/20 px-4 pb-4 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <LanguageToggle />
                  <span className="inline-flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground">
                    <Sparkles className="size-3.5 text-gold" aria-hidden="true" />
                    BULLION
                  </span>
                </div>
                {!sessionReady ? (
                  <span aria-hidden="true" className="h-12 w-full rounded-full bg-white/[0.04]" />
                ) : email ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setOpen(false)}
                      tabIndex={open ? 0 : -1}
                      className="btn-gold flex min-h-12 items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"
                    >
                      <UserRound className="size-4" />
                      {accountLabel} · Dashboard
                    </Link>
                    <button
                      type="button"
                      tabIndex={open ? 0 : -1}
                      onClick={signOut}
                      className="btn-ghost flex min-h-12 items-center justify-center gap-2 rounded-full py-3 text-sm font-medium"
                    >
                      <LogOut className="size-4" />
                      Cerrar sesión
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      tabIndex={open ? 0 : -1}
                      className="btn-ghost flex min-h-12 items-center justify-center rounded-full py-3 text-center text-sm font-medium"
                    >
                      {t.nav.login}
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => {
                        setOpen(false)
                        trackCta('cta_create_account', 'mobile-menu')
                      }}
                      tabIndex={open ? 0 : -1}
                      className="btn-gold flex min-h-12 items-center justify-center rounded-full py-3 text-center text-sm font-semibold"
                    >
                      {t.nav.createAccount}
                    </Link>
                  </div>
                )}
                <InstallApp className="btn-ghost flex min-h-12 w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-medium" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
