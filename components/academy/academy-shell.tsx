import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import type { ReactNode } from 'react'
import { AcademyLocaleLink, AcademyView } from './academy-interactions'
import { academyCopy, academyLanguages, academyPath } from '@/lib/academy'
import type { AcademyGuide } from '@/lib/academy-content'
import type { Lang } from '@/lib/content'

const languageNames = { es: 'Español', en: 'English' }

export function AcademyShell({ locale, guide, children }: { locale: Lang; guide?: AcademyGuide; children: ReactNode }) {
  const copy = academyCopy[locale]
  return (
    <div lang={locale} className="min-h-screen bg-background">
      <a href="#academy-main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-3 focus:z-30 focus:rounded-md focus:bg-gold focus:px-4 focus:py-3 focus:text-black">{copy.skip}</a>
      <header className="border-b border-line bg-surface/75">
        <div className="mx-auto flex min-h-15 max-w-6xl items-center justify-between gap-2 px-4 sm:min-h-16 sm:px-8 lg:px-10">
          <Link href={academyPath(locale)} className="inline-flex min-h-11 items-center gap-2 rounded-sm font-display text-xs font-semibold tracking-[0.05em] focus-visible:outline-2 focus-visible:outline-gold sm:gap-3 sm:text-sm">
            <BookOpen aria-hidden="true" className="size-4 shrink-0 text-gold sm:size-5" strokeWidth={1.6} />
            <span><b className="font-extrabold tracking-[0.17em]">BULLION</b>{' '}<span className="text-gold-light">Academy</span></span>
          </Link>
          <nav aria-label={copy.language} className="flex shrink-0 items-center rounded-full border border-line p-0.5 font-mono text-xs">
            {academyLanguages.map((lang) => lang === locale ? (
              <span key={lang} aria-current="true" aria-label={languageNames[lang]} lang={lang} className="grid size-11 place-items-center rounded-full bg-gold/12 text-gold-light">{lang.toUpperCase()}</span>
            ) : (
              <AcademyLocaleLink key={lang} locale={lang} href={academyPath(lang, guide)} hrefLang={lang} lang={lang} aria-label={languageNames[lang]} className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-gold">{lang.toUpperCase()}</AcademyLocaleLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="academy-main" tabIndex={-1}>
        {children}
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 py-2 text-xs sm:min-h-20 sm:px-8 sm:py-4 sm:text-sm lg:px-10">
          <span className="font-display font-semibold tracking-wide text-muted-foreground">BULLION Academy</span>
          <Link href="/" className="inline-flex min-h-11 items-center rounded-sm text-gold-light hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">{copy.home}</Link>
        </div>
      </footer>
      <AcademyView locale={locale} id={guide?.id} />
    </div>
  )
}
