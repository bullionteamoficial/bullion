import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import type { ReactNode } from 'react'
import { SiteEffects } from '@/components/site-effects'
import { AcademyLocaleLink, AcademyView } from './academy-interactions'
import { academyCopy, academyLanguages, academyPath } from '@/lib/academy'
import type { AcademyGuide } from '@/lib/academy-content'
import type { Lang } from '@/lib/content'

const languageNames = { es: 'Español', en: 'English' }

export function AcademyShell({ locale, guide, children }: { locale: Lang; guide?: AcademyGuide; children: ReactNode }) {
  const copy = academyCopy[locale]
  return (
    <div lang={locale} className="pub min-h-screen bg-background">
      <a href="#academy-main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-3 focus:z-30 focus:rounded-md focus:bg-gold focus:px-4 focus:py-3 focus:text-black">{copy.skip}</a>
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#07070a]/82 backdrop-blur-xl">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/25 to-transparent" />
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-8 lg:px-10">
          <Link href={academyPath(locale)} className="group inline-flex min-h-11 items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:gap-3">
            <span
              aria-hidden="true"
              className="relative flex size-9 shrink-0 items-center justify-center rounded-[0.7rem] border border-gold/30 bg-[linear-gradient(145deg,rgba(214,175,98,0.22),rgba(214,175,98,0.04))] text-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_8px_20px_-12px_rgba(214,175,98,0.6)]"
            >
              <BookOpen className="size-4" strokeWidth={1.7} />
              <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-gold-light shadow-[0_0_8px_2px_rgba(214,175,98,0.55)]" />
            </span>
            <span className="font-display text-xs font-extrabold tracking-[0.16em] text-foreground sm:text-sm">
              BULLION <span className="font-bold tracking-[0.04em] text-gold-light">Academy</span>
            </span>
          </Link>
          <nav aria-label={copy.language} className="flex shrink-0 items-center rounded-full border border-white/10 bg-white/[0.035] p-0.5 font-mono text-[0.68rem] tracking-[0.14em]">
            {academyLanguages.map((lang) => lang === locale ? (
              <span key={lang} aria-current="true" aria-label={languageNames[lang]} lang={lang} className="grid size-11 place-items-center rounded-full bg-gold/15 text-gold shadow-[inset_0_0_0_1px_rgba(214,175,98,0.28)] sm:size-11">{lang.toUpperCase()}</span>
            ) : (
              <AcademyLocaleLink key={lang} locale={lang} href={academyPath(lang, guide)} hrefLang={lang} lang={lang} aria-label={languageNames[lang]} className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-gold sm:size-11">{lang.toUpperCase()}</AcademyLocaleLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="academy-main" tabIndex={-1}>
        {children}
      </main>
      <footer className="relative overflow-hidden border-t border-white/[0.07] bg-[#060609]/70">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/25 to-transparent" />
        <div className="mx-auto flex min-h-18 max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 py-3 text-xs sm:min-h-20 sm:px-8 sm:text-sm lg:px-10">
          <span className="flex items-center gap-2 font-display font-semibold tracking-wide text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-gold/70" />
            BULLION Academy
          </span>
          <Link href="/" className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 text-gold-light transition-colors hover:border-gold/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
            {copy.home}
            <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </footer>
      <AcademyView locale={locale} id={guide?.id} />
      <SiteEffects />
    </div>
  )
}
