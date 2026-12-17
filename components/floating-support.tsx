'use client'

import { MessageCircle } from 'lucide-react'
import { TELEGRAM_URL } from '@/lib/content'
import { WhatsAppIcon, TelegramIcon } from '@/components/contact-buttons'
import { buildWhatsAppLink } from '@/lib/contact'
import { useLanguage } from '@/components/language-provider'

export function FloatingSupport() {
  const { lang } = useLanguage()
  return (
    <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-3 z-40 flex flex-col gap-2 sm:right-5" aria-label={lang === 'es' ? 'Soporte' : 'Support'}>
      <a href={buildWhatsAppLink(lang === 'es' ? 'Hola Bullion, necesito ayuda.' : 'Hello Bullion, I need help.')} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid size-12 place-items-center rounded-full bg-[#25d366] text-white shadow-lg transition hover:scale-105">
        <WhatsAppIcon className="size-6" />
      </a>
      <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Telegram" className="grid size-12 place-items-center rounded-full bg-[#229ed9] text-white shadow-lg transition hover:scale-105">
        <TelegramIcon className="size-6" />
      </a>
    </div>
  )
}
