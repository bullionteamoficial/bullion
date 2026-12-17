'use client'

import Link from 'next/link'
import { BookOpen, Wallet } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { WhatsAppIcon, TelegramIcon } from '@/components/contact-buttons'
import { buildWhatsAppLink } from '@/lib/contact'
import { TELEGRAM_URL } from '@/lib/content'
import { trackCta } from '@/lib/analytics'

export function CryptoPaymentHelp({ location, compact = false, guideOnly = false }: { location: string; compact?: boolean; guideOnly?: boolean }) {
  const { lang } = useLanguage()
  const es = lang === 'es'
  const message = es
    ? 'Hola BULLION, necesito ayuda con mi orden de NOWPayments. ¿Me ayudan a verificar la moneda y la red?'
    : 'Hi BULLION, I need help checking the payment currency and network for my NOWPayments order.'
  const guide = (
    <Link
      href="/guia-pago-cripto"
      onClick={() => trackCta('cta_how_it_works', location + '-crypto-guide')}
      className="inline-flex min-h-11 items-center gap-1.5 font-medium text-gold transition-colors hover:text-gold-light"
    >
      <BookOpen className="size-4" aria-hidden="true" />
      {es ? 'Guía de pago' : 'Payment guide'}
    </Link>
  )
  if (guideOnly) return guide
  return (
    <aside
      aria-label={es ? 'Ayuda para pagar con criptomonedas' : 'Crypto payment assistance'}
      className={`rounded-2xl border border-gold/20 bg-[linear-gradient(125deg,rgba(214,175,98,0.09),rgba(255,255,255,0.018)_60%,rgba(255,255,255,0.01))] backdrop-blur-sm ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold">
          <Wallet className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">{es ? '¿Necesitás ayuda con NOWPayments?' : 'Need help with NOWPayments?'}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {es
              ? 'Consultá cómo enviar BTC, ETH o USDT por la red de tu orden. Si ya pagaste, no repitas el envío.'
              : 'Learn how to send BTC, ETH or USDT on the network in your order. If you already paid, do not send again.'}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium">
            {location !== 'crypto-guide-end' && guide}
            <a
              href={buildWhatsAppLink(message)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCta('cta_whatsapp', location + '-crypto-help')}
              className="inline-flex min-h-11 items-center gap-1.5 text-foreground/80 transition-colors hover:text-foreground"
            >
              <WhatsAppIcon /> WhatsApp
            </a>
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCta('cta_telegram', location + '-crypto-help')}
              className="inline-flex min-h-11 items-center gap-1.5 text-foreground/80 transition-colors hover:text-foreground"
            >
              <TelegramIcon /> Telegram
            </a>
          </div>
        </div>
      </div>
    </aside>
  )
}
