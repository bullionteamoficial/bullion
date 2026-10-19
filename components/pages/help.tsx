'use client'

import { OfficialText } from '@/components/official-badge'
import { CtaLink } from '@/components/cta-link'
import { FaqList } from '@/components/faq-list'
import { useLanguage } from '@/components/language-provider'
import { Container, PageHeader } from '@/components/section-heading'
import { TELEGRAM_URL } from '@/lib/content'

export function HelpPage() {
  const { t } = useLanguage()
  const p = t.pages.help

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <section className="py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[14rem_1fr] lg:gap-14">
          <nav aria-label={p.title} className="hidden lg:block">
            <ul className="sticky top-24 space-y-1 border-l border-white/[0.08]">
              {p.categories.map((cat, i) => (
                <li key={cat.title}>
                  <a
                    href={`#cat-${i}`}
                    className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-muted-foreground transition-colors hover:border-gold hover:text-foreground"
                  >
                    {cat.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-12">
            {p.categories.map((cat, i) => (
              <section key={cat.title} id={`cat-${i}`} className="scroll-mt-24" aria-labelledby={`cat-title-${i}`}>
                <h2 id={`cat-title-${i}`} className="font-display mb-4 text-xl font-bold text-foreground">
                  {cat.title}
                </h2>
                <FaqList items={cat.items} />
              </section>
            ))}

            <div className="rounded-2xl border border-gold/30 bg-gold/[0.06] p-7">
              <h2 className="font-display text-xl font-bold text-foreground">{p.stillTitle}</h2>
              <p className="mt-2 text-sm text-muted-foreground"><OfficialText>{p.stillText}</OfficialText></p>
              <CtaLink href={TELEGRAM_URL} external event="cta_telegram" location="help" className="mt-5">
                <OfficialText focusable={false}>{t.cta.talk}</OfficialText>
              </CtaLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
