import type { Metadata } from 'next'
import { HelpPage } from '@/components/pages/help'

export const metadata: Metadata = {
  alternates: { canonical: '/help', languages: { es: '/es', en: '/en' } },
  title: 'FAQ: pagos en 24h, retiro mínimo y permanencia',
  description: 'Answers about BULLION licenses, Networks, Powers, purchase and activation, your account and security.',
}

export default function Page() {
  return <HelpPage />
}
