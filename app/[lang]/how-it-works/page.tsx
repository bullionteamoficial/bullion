import type { Metadata } from 'next'
import { HowItWorksPage } from '@/components/pages/how-it-works'

export const metadata: Metadata = {
  title: 'How it works | Bullion',
  description: 'Regístrate, elige potencia y paga con NOWPayments desde cualquier dispositivo.',
}

export default function Page() {
  return <HowItWorksPage />
}
