'use client'

import { Check, Send, ShieldCheck } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Container, PageHeader } from '@/components/section-heading'
import { TELEGRAM_URL } from '@/lib/content'

export function ContactPage() {
  const { t } = useLanguage()
  const p = t.pages.contact

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <section className="py-16 sm:py-20">
        <Container className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="rounded-2xl border border-gold/35 bg-gradient-to-br from-gold/[0.12] via-gold/[0.04] to-transparent p-8">
            <span className="flex size-12 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
              <Send className="size-5" aria-hidden="true" />
            </span>
            <h2 className="font-display mt-6 text-2xl font-bold text-foreground">{p.telegramTitle}</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{p.telegramText}</p>
            <p className="font-display mt-6 text-3xl font-extrabold text-gold-gradient">{p.handle}</p>
            <CtaLink href={TELEGRAM_URL} external event="cta_telegram" location="contact" className="mt-6">
              <Send className="size-4" aria-hidden="true" />
              {t.cta.talk}
            </CtaLink>

            <h3 className="font-display mt-10 text-base font-semibold text-foreground">{p.includeTitle}</h3>
            <ul className="mt-4 space-y-3">
              {p.include.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                  <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </article>

          <div className="space-y-4">
            <article className="card-premium rounded-2xl p-7">
              <ShieldCheck className="size-5 text-gold" aria-hidden="true" />
              <h2 className="font-display mt-4 text-lg font-bold text-foreground">{p.safeTitle}</h2>
              <ul className="mt-4 space-y-3">
                {p.safe.map((item) => (
                  <li key={item} className="text-sm leading-relaxed text-muted-foreground">
                    {item}
                  </li>
                ))}
              </ul>
            </article>
            <article className="card-premium rounded-2xl p-7">
              <h2 className="font-display text-lg font-bold text-foreground">{p.noAccount}</h2>
              <CtaLink href="/register" event="cta_create_account" location="contact" variant="ghost" className="mt-4">
                {t.cta.createAccount}
              </CtaLink>
            </article>
          </div>
        </Container>
      </section>
    </>
  )
}
