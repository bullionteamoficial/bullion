import type { Metadata } from 'next'
import { CryptoPaymentGuide } from '@/components/crypto-payment-guide'

export const metadata: Metadata = {
  title: 'Guía para comprar USDT y pagar con BEP20 | BULLION',
  description: 'Cómo comprar USDT, elegir BNB Smart Chain (BEP20) y pagar tu licencia BULLION. Guía paso a paso para principiantes con ayuda por WhatsApp y Telegram.',
  alternates: { canonical: '/guia-pago-cripto' },
}

export default function Page() {
  return <CryptoPaymentGuide />
}
