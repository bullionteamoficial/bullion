'use client'

import { useState } from 'react'
import { trackCta, type CtaEvent } from '@/lib/analytics'
import { buildWhatsAppLink } from '@/lib/contact'
import { TELEGRAM_URL } from '@/lib/content'
import { useLanguage } from '@/components/language-provider'

export function WhatsAppIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2a9.93 9.93 0 0 0-8.5 15.07L2 22l5.07-1.5A9.96 9.96 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3 .88.9-2.93-.2-.31a8.1 8.1 0 1 1 6.73 3.67Zm4.45-6.06c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12s-.63.79-.77.95c-.14.16-.28.18-.52.06a6.6 6.6 0 0 1-1.94-1.2 7.3 7.3 0 0 1-1.34-1.67c-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.8-.2-.47-.4-.4-.55-.41h-.47c-.16 0-.42.06-.64.3s-.84.82-.84 2 .86 2.32.98 2.48c.12.16 1.7 2.6 4.1 3.64.57.25 1.02.4 1.37.5.58.18 1.1.16 1.51.1.46-.07 1.44-.59 1.64-1.15.2-.57.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28Z" />
    </svg>
  )
}

export function TelegramIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21.94 4.35 18.7 19.6c-.24 1.08-.88 1.35-1.78.84l-4.9-3.62-2.37 2.28c-.26.26-.48.48-.99.48l.35-5L18.1 6.4c.4-.35-.09-.55-.62-.2L6.3 13.2l-4.82-1.5c-1.05-.33-1.07-1.05.22-1.55l18.84-7.26c.87-.32 1.64.2 1.36 1.46Z" />
    </svg>
  )
}

const channelClass =
  'group inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full border border-gold/30 bg-[linear-gradient(180deg,rgba(214,175,98,0.13),rgba(214,175,98,0.035))] px-5 py-3 text-sm font-semibold text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_14px_30px_-20px_rgba(214,175,98,0.55)] transition-[border-color,background-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:border-gold/60 hover:bg-[linear-gradient(180deg,rgba(214,175,98,0.2),rgba(214,175,98,0.06))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:translate-y-0 active:scale-[0.985]'

const channelIconClass =
  'grid size-6 shrink-0 place-items-center rounded-full bg-[linear-gradient(180deg,#f2dda3,#c39a4f)] text-[#171107] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]'

type ButtonProps = {
  /** Pre-filled message. Falls back to a generic greeting. */
  href?: string
  location: string
  label?: string
  className?: string
  event?: CtaEvent
  message?: string
}

export function WhatsAppButton({ href, location, label, className = '', event = 'cta_whatsapp' }: ButtonProps) {
  const { lang } = useLanguage()
  const link = href ?? buildWhatsAppLink(lang === 'es' ? 'Hola BULLION, quiero consultar sobre una licencia.' : 'Hello BULLION, I would like to ask about a license.')
  return (
    <a href={link} target="_blank" rel="noopener noreferrer" onClick={() => trackCta(event, location)} className={`${channelClass} ${className}`}>
      <span aria-hidden="true" className={channelIconClass}><WhatsAppIcon className="size-3.5" /></span>
      {label ?? (lang === 'es' ? 'Hablar por WhatsApp' : 'Chat on WhatsApp')}
    </a>
  )
}

export function TelegramButton({ href = TELEGRAM_URL, location, label, className = '', event = 'cta_telegram', message }: ButtonProps) {
  const { lang } = useLanguage()
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const copyLabel = label ?? (lang === 'es' ? 'Copiar resumen para Telegram' : 'Copy summary for Telegram')
  const openLabel = lang === 'es' ? 'Abrir chat oficial de Telegram' : 'Open official Telegram chat'

  if (!message) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackCta(event, location)} className={`${channelClass} ${className}`}>
        <span aria-hidden="true" className={channelIconClass}><TelegramIcon className="size-3.5" /></span>
        {label ?? (lang === 'es' ? 'Telegram oficial' : 'Official Telegram')}
      </a>
    )
  }

  const copyMessage = async () => {
    trackCta(event, location)
    setCopyFailed(false)
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(message)
      setCopied(true)
    } catch {
      setCopied(false)
      setCopyFailed(true)
    }
  }

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <button type="button" onClick={copyMessage} className={channelClass}>
        <span aria-hidden="true" className={channelIconClass}><TelegramIcon className="size-3.5" /></span>
        {copied ? (lang === 'es' ? 'Resumen copiado correctamente' : 'Summary copied successfully') : copyLabel}
      </button>
      {copied && (
        <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackCta(event, `${location}-open`)} className="btn-ghost inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-gold-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
          <TelegramIcon className="size-4" />
          {openLabel}
        </a>
      )}
      {copyFailed && (
        <div className="flex flex-col gap-2 rounded-xl border border-gold/30 bg-gold/[0.06] p-3 text-left">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {lang === 'es' ? 'No pudimos copiar automáticamente. Seleccioná el texto, copialo y luego abrí Telegram.' : 'Automatic copy was unavailable. Select the text, copy it, then open Telegram.'}
          </p>
          <textarea readOnly value={message} aria-label={lang === 'es' ? 'Resumen para copiar en Telegram' : 'Summary to copy into Telegram'} onFocus={(event) => event.currentTarget.select()} className="min-h-28 w-full resize-y rounded-lg border border-border bg-background/80 p-3 text-xs leading-relaxed text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold" />
          <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackCta(event, `${location}-open-fallback`)} className="btn-ghost inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-gold-light">
            <TelegramIcon className="size-4" />
            {openLabel}
          </a>
        </div>
      )}
    </div>
  )
}

/** Both official channels are presented as equivalent commercial options. */
export function ContactButtons({
  location,
  whatsappHref,
  telegramHref,
  telegramMessage,
  className = '',
}: {
  location: string
  whatsappHref?: string
  telegramHref?: string
  telegramMessage?: string
  className?: string
}) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row ${className}`}>
      <WhatsAppButton href={whatsappHref} location={location} className="flex-1" />
      <TelegramButton href={telegramHref} message={telegramMessage} location={location} className="flex-1" />
    </div>
  )
}
