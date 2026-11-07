'use client'

import Link from 'next/link'
import { BookOpen, HelpCircle, MessageCircle, Wallet } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { WhatsAppIcon, TelegramIcon } from '@/components/contact-buttons'
import { buildWhatsAppLink } from '@/lib/contact'
import { TELEGRAM_URL } from '@/lib/content'
import { trackCta } from '@/lib/analytics'

export function CryptoPaymentHelp({ location, compact = false, method='bep20' }: { location: string; compact?: boolean; method?:'bep20'|'tron' }) {
  const {lang} = useLanguage()
  const es = lang === 'es'
  const tron=method==='tron'
  const message = es
    ? (tron?'Hola BULLION, necesito ayuda para comprar USDT y pagar por TRON (TRC20).':'Hola BULLION, quiero comprar una licencia pero no sé cómo comprar USDT ni pagar por BEP20. ¿Me pueden ayudar paso a paso?')
    : (tron?'Hello BULLION, I need help paying with USDT on TRON (TRC20).':'Hello BULLION, I want to purchase a license but need help buying USDT and paying on BEP20. Can you guide me step by step?')
  return (
    <aside aria-label={es ? 'Ayuda para pagar con criptomonedas' : 'Crypto payment assistance'}
      className={`rounded-2xl border border-gold/25 bg-[linear-gradient(130deg,rgba(214,175,98,0.09),rgba(255,255,255,0.015))] ${compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'}`}>
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold"><Wallet className="size-4" aria-hidden="true"/></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">{tron?(es?'Tu licencia se paga con USDT · TRC20':'Pay for your license with USDT · TRC20'):(es ? 'Tu licencia se paga con USDT · BEP20' : 'Pay for your license with USDT · BEP20')}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {es ? '¿Es tu primera vez usando criptomonedas? Te explicamos cómo conseguir USDT y completar el pago. También podés hablar con un asesor antes de comprar.' : 'New to crypto? Learn how to get USDT and complete payment, or ask our team for help before buying.'}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
            <Link href={tron?"/guia-pago-cripto#pago-trc20":"/guia-pago-cripto"} onClick={()=>trackCta('cta_how_it_works',location+'-crypto-guide')} className="inline-flex min-h-9 items-center gap-1.5 text-gold hover:text-gold-light"><BookOpen className="size-4" aria-hidden="true"/>{es ? 'Guía paso a paso' : 'Step-by-step guide'}</Link>
            <a href={buildWhatsAppLink(message)} target="_blank" rel="noopener noreferrer" onClick={()=>trackCta('cta_whatsapp',location+'-crypto-help')} className="inline-flex min-h-9 items-center gap-1.5 text-foreground/80 hover:text-foreground"><WhatsAppIcon /> WhatsApp</a>
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" onClick={()=>trackCta('cta_telegram',location+'-crypto-help')} className="inline-flex min-h-9 items-center gap-1.5 text-foreground/80 hover:text-foreground"><TelegramIcon /> Telegram</a>
          </div>
        </div>
      </div>
    </aside>
  )
}
