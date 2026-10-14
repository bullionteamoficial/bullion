'use client'

import Link from 'next/link'
import { Send } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { LanguageToggle } from '@/components/navbar'
import { trackCta } from '@/lib/analytics'
import { TELEGRAM_URL } from '@/lib/content'

export function LicenseRequired() {
  const { t } = useLanguage()
  const l = t.license

  return (
    <div className="pub hero-glow min-h-screen">
      <div className="mx-auto flex max-w-lg justify-end px-5 pt-5">
        <LanguageToggle />
      </div>
      <main className="flex items-center justify-center px-5 py-12">
        <section className="card-premium w-full max-w-lg rounded-2xl p-8 sm:p-10" aria-labelledby="license-title">
          <p className="eyebrow">{l.eyebrow}</p>
          <h1 id="license-title" className="font-display mt-4 text-3xl font-bold leading-tight text-foreground text-balance">
            {l.title}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{l.text}</p>

          <h2 className="font-display mt-8 text-sm font-semibold text-foreground">{l.stepsTitle}</h2>
          <ol className="mt-3 space-y-3">
            {l.steps.map((step, i) => (
              <li key={step} className="flex gap-3 text-sm text-foreground/85">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-xs font-bold text-gold">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCta('cta_telegram', 'license-required')}
              className="btn-gold inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              <Send className="size-4" aria-hidden="true" />
              {t.cta.talk}
            </a>
            <Link href="/plans" className="btn-ghost inline-flex flex-1 items-center justify-center rounded-full px-6 py-3 text-sm font-medium">
              {l.plans}
            </Link>
          </div>
          <Link href="/" className="mt-5 block text-center text-sm text-muted-foreground hover:text-foreground">
            {l.home}
          </Link>
        </section>
      </main>
    </div>
  )
}
