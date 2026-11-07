'use client'

import { ArrowUpRight, Bell, BookOpenText, MessagesSquare } from 'lucide-react'
import { TelegramIcon } from '@/components/contact-buttons'
import { trackCta } from '@/lib/analytics'
import { useLanguage } from '@/components/language-provider'
import { TELEGRAM_ES_CHANNEL_URL } from '@/lib/telegram-channel'

export function TelegramCommunity({ placement='home' }: { placement?: string }) {
  const { lang } = useLanguage()
  const es = lang === 'es'
  return (
    <section className="section-rule px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="telegram-community-title">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-gold/30 bg-[radial-gradient(ellipse_at_95%_10%,rgb(214_175_98_/_0.14),transparent_62%),linear-gradient(135deg,rgb(22_20_17),rgb(12_13_17)_60%)] px-6 py-9 shadow-[0_20px_60px_-40px_rgba(214,175,98,0.4)] sm:px-10 sm:py-12">
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 size-56 rounded-full border border-gold/10 sm:size-80"/>
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <div>
            <p className="eyebrow flex items-center gap-2"><TelegramIcon className="size-4"/> BULLION · TELEGRAM</p>
            <h2 id="telegram-community-title" className="font-display mt-4 max-w-2xl text-balance text-2xl font-extrabold leading-tight text-foreground sm:text-4xl">
              {es ? 'No te pierdas lo que viene en BULLION.' : 'Follow the next chapter of BULLION.'}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {es
                ? 'Sumate al canal oficial en español para seguir anuncios, novedades del software y guías cuando las publiquemos. Todo en un solo lugar.'
                : 'Join our Spanish-language official channel for software updates, announcements, and guides as they are published.'}
            </p>
            <a href={TELEGRAM_ES_CHANNEL_URL} target="_blank" rel="noopener noreferrer"
              onClick={()=>trackCta('cta_telegram_channel',placement)}
              className="btn-gold mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
              <TelegramIcon className="size-4"/>
              {es ? 'Entrar al canal oficial' : 'Join the Spanish channel'}
              <ArrowUpRight aria-hidden="true" className="size-4"/>
            </a>
            <p className="mt-3 text-xs text-muted-foreground">
              {es ? 'Acceso gratuito · Canal de anuncios · La atención comercial sigue por los canales de soporte.' : 'Free to join · Announcements channel · Customer support remains separate.'}
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1" aria-label={es ? 'Qué vas a encontrar' : 'What to expect'}>
            {[
              { Icon: Bell, title: es?'Anuncios oficiales':'Official announcements', detail:es?'Novedades directamente de BULLION':'Updates from BULLION' },
              { Icon: BookOpenText, title:es?'Guías y novedades':'Guides & updates', detail:es?'Funciones, explicaciones y próximos lanzamientos':'Features, explainers and launches' },
              { Icon: MessagesSquare, title:es?'Contenido en español':'Spanish-language content', detail:es?'Sin mezclarlo con el chat de soporte':'Separate from support chats' },
            ].map(({Icon,title,detail})=>(
              <li key={title} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3">
                <Icon className="size-5 shrink-0 text-gold" aria-hidden="true"/>
                <span><span className="block text-sm font-semibold text-foreground">{title}</span><span className="mt-0.5 block text-xs text-muted-foreground">{detail}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
