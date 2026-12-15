import type { Metadata } from 'next'
import { CryptoPaymentGuide } from '@/components/crypto-payment-guide'

export const metadata: Metadata = {
  title: 'Cómo pagar con NOWPayments | BULLION',
  description: 'Cómo elegir BTC, ETH o USDT y verificar la red de pago en NOWPayments. Guía paso a paso para principiantes con ayuda por WhatsApp y Telegram.',
  alternates: { canonical: '/guia-pago-cripto' },
}

export default function Page() {
  return <CryptoPaymentGuide />
}
