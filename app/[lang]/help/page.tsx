import type { Metadata } from 'next'
import { HelpPage } from '@/components/pages/help'

export const metadata: Metadata = {
  title: 'FAQ | Bullion',
  description: 'Preguntas frecuentes sobre pagos, retiros, licencias y permanencia.',
}

export default function Page() {
  return <HelpPage />
}
