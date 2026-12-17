'use client'

import { ArrowUpRight, Bell, BookOpenText, MessagesSquare } from 'lucide-react'
import { TelegramIcon } from '@/components/contact-buttons'
import { trackCta } from '@/lib/analytics'
import { useLanguage } from '@/components/language-provider'
import { TELEGRAM_ES_CHANNEL_URL } from '@/lib/telegram-channel'
import { Reveal } from '@/components/reveal'

export function TelegramCommunity({ placement = 'home' }: { placement?: string }) {
  const { lang } = useLanguage()
  const es = lang === 'es'
  return (
    <section className="section-rule relative overflow-hidden px-5 py-16 sm:px-8 sm:py-24" aria-labelledby="telegram-community-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.045] blur-[120px]"
      />
      <Reveal>
        <div className="beam-rim relative mx-auto max-w-7xl overflow-hidden rounded-[2.25rem] bg-[linear-gradient(150deg,rgba(26,23,17,0.98),rgba(9,9,12,0.99)_58%)] p-[1px] shadow-[0_44px_120px_-56px_rgba(214,175,98,0.5)]">
          <div className="relative overflow-hidden rounded-[calc(2.25rem-1px)] px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
            <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 opacity-45" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 size-72 rounded-full border border-gold/10 sm:size-[26rem]" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 size-56 rounded-full border border-dashed border-gold/15 sm:size-80 [animation:pub-orbit-spin_70s_linear_infinite]" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 top-8 hidden size-64 items-center justify-center text-gold/[0.065] lg:flex">
              <TelegramIcon className="size-56" />
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 right-4 hidden select-none font-display text-[7.5rem] font-extrabold tracking-[0.04em] text-white/[0.022] xl:block"
            >
              SIGNAL
            </span>

            <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
              <div>
                <p className="eyebrow inline-flex items-center gap-2.5 rounded-full border border-gold/25 bg-gold/[0.06] px-3 py-1.5">
                  <span className="pulse-dot" aria-hidden="true" />
                  <TelegramIcon className="size-3.5" /> BULLION · TELEGRAM
                </p>
                <h2
                  id="telegram-community-title"
                  className="font-display mt-5 max-w-2xl text-balance text-[1.9rem] font-extrabold leading-[1.06] tracking-[-0.035em] text-foreground sm:text-[2.6rem] lg:text-[2.9rem]"
                >
                  {es ? 'No te pierdas lo que viene en BULLION.' : 'Follow the next chapter of BULLION.'}
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {es
                    ? 'Sumate al canal oficial en español para seguir anuncios, novedades del software y guías cuando las publiquemos. Todo en un solo lugar.'
                    : 'Join our Spanish-language official channel for software updates, announcements, and guides as they are published.'}
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href={TELEGRAM_ES_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackCta('cta_telegram_channel', placement)}
                    className="btn-gold group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold"
                  >
                    <TelegramIcon className="size-4" />
                    {es ? 'Entrar al canal oficial' : 'Join the Spanish channel'}
                    <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                  <span className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground/80">
                    <span aria-hidden="true" className="size-1 rounded-full bg-gold shadow-[0_0_8px_2px_rgba(214,175,98,0.45)]" />
                    {es ? 'Canal oficial · Gratuito' : 'Official channel · Free'}
                  </span>
                </div>
                <p className="mt-3 max-w-lg text-xs leading-relaxed text-muted-foreground">
                  {es
                    ? 'Acceso gratuito · Canal de anuncios · La atención comercial sigue por los canales de soporte.'
                    : 'Free to join · Announcements channel · Customer support remains separate.'}
                </p>
              </div>

              <ul className="grid gap-3" aria-label={es ? 'Qué vas a encontrar' : 'What to expect'}>
                {[
                  { Icon: Bell, title: es ? 'Anuncios oficiales' : 'Official announcements', detail: es ? 'Novedades directamente de BULLION' : 'Updates from BULLION' },
                  { Icon: BookOpenText, title: es ? 'Guías y novedades' : 'Guides & updates', detail: es ? 'Funciones, explicaciones y próximos lanzamientos' : 'Features, explainers and launches' },
                  { Icon: MessagesSquare, title: es ? 'Contenido en español' : 'Spanish-language content', detail: es ? 'Sin mezclarlo con el chat de soporte' : 'Separate from support chats' },
                ].map(({ Icon, title, detail }, i) => (
                  <li
                    key={title}
                    data-spotlight
                    className="group relative flex items-center gap-3.5 overflow-hidden rounded-2xl border border-white/[0.085] bg-[linear-gradient(120deg,rgba(255,255,255,0.05),rgba(255,255,255,0.015))] px-4 py-4 backdrop-blur-sm transition-colors duration-200 hover:border-gold/30"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-gold/25 bg-gold/10 text-gold transition-transform duration-300 group-hover:scale-105">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-foreground">{title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{detail}</span>
                    </span>
                    <span aria-hidden="true" className="font-mono text-[0.55rem] tracking-[0.14em] text-gold/45">
                      0{i + 1}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
