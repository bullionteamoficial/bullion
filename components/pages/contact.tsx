'use client'

import { OfficialText } from '@/components/official-badge'
import { WHATSAPP_DISPLAY } from '@/lib/contact'
import { Check, Send, ShieldCheck, UserRoundPlus } from 'lucide-react'
import { WhatsAppButton, TelegramButton } from '@/components/contact-buttons'
import { whatsAppFor } from '@/lib/contact-message'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, PageHeader } from '@/components/section-heading'

export function ContactPage() {
  const { t, lang } = useLanguage()
  const p = t.pages.contact
  const es = lang === 'es'

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} chapter="05" />

      <section className="relative overflow-hidden py-16 sm:py-24">
        <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 top-0 h-72 opacity-25" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-36 top-1/4 size-[28rem] rounded-full bg-gold/[0.05] blur-[120px]" />
        <Container className="relative grid gap-4 lg:grid-cols-[1.12fr_0.88fr] lg:gap-5">
          <Reveal className="h-full">
            <article
              data-spotlight
              className="beam-rim relative h-full overflow-hidden rounded-[2rem] bg-[linear-gradient(155deg,rgba(30,26,18,0.97),rgba(10,10,13,0.99)_60%)] p-[1px] shadow-[0_40px_100px_-52px_rgba(214,175,98,0.5)]"
            >
              <div className="relative h-full overflow-hidden rounded-[calc(2rem-1px)] p-7 sm:p-9">
                <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 opacity-40" />
                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <span className="icon-tile size-12">
                      <Send className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-gold/60">01</span>
                  </div>
                  <p className="eyebrow relative mt-6">{es ? 'Canal principal' : 'Primary channel'}</p>
                  <h2 className="font-display relative mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-[1.85rem]">
                    {es ? 'Contacto directo con BULLION' : 'Contact BULLION directly'}
                  </h2>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                    {es
                      ? 'Consultá por WhatsApp. Telegram sigue disponible como canal oficial alternativo.'
                      : 'Contact us through WhatsApp. Telegram remains an official alternative.'}
                  </p>
                  <p className="font-display relative mt-7 flex items-center text-[1.95rem] font-extrabold leading-none tracking-[-0.03em] sm:text-[2.4rem]">
                    <span className="text-gold-gradient">{WHATSAPP_DISPLAY}</span>
                  </p>
                  <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><OfficialText>{p.handle}</OfficialText></p>
                  <div className="relative mt-6 flex flex-col gap-3 sm:flex-row">
                    <WhatsAppButton href={whatsAppFor({ lang })} location="contact" />
                    <TelegramButton location="contact" label={es ? 'Hablar por Telegram' : 'Chat on Telegram'} />
                  </div>

                  <div className="gold-line my-8" />
                  <h3 className="font-display text-base font-bold tracking-tight text-foreground">{p.includeTitle}</h3>
                  <ul className="mt-4 space-y-3">
                    {p.include.map((item) => (
                      <li key={item} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                        <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/10 text-gold">
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                        <OfficialText>{item}</OfficialText>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          </Reveal>

          <div className="flex flex-col gap-4">
            <Reveal delay={70} className="h-full">
              <article data-spotlight className="card-premium group relative overflow-hidden rounded-3xl p-7 sm:p-8">
                <span aria-hidden="true" className="num-ghost right-5 top-4 text-[3.6rem] opacity-70">02</span>
                <div className="relative flex items-center justify-between gap-3">
                  <span className="icon-tile size-11">
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  </span>
                </div>
                <h2 className="font-display relative mt-6 text-lg font-bold tracking-tight text-foreground sm:text-xl">{p.safeTitle}</h2>
                <ul className="relative mt-4 space-y-3">
                  {p.safe.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                      <span aria-hidden="true" className="mt-2 size-1 shrink-0 rotate-45 bg-gold/70" />
                      <OfficialText>{item}</OfficialText>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
            <Reveal delay={120} className="h-full">
              <article data-spotlight className="surface-panel relative overflow-hidden rounded-3xl p-7 sm:p-8">
                <span className="icon-tile size-11">
                  <UserRoundPlus className="size-5" aria-hidden="true" />
                </span>
                <h2 className="font-display mt-6 text-lg font-bold tracking-tight text-foreground sm:text-xl">{p.noAccount}</h2>
                <CtaLink href="/register" event="cta_create_account" location="contact" variant="ghost" className="mt-5">
                  {t.cta.createAccount}
                </CtaLink>
              </article>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  )
}
