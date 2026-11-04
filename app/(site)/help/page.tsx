import type { Metadata } from 'next'
import { HelpPage } from '@/components/pages/help'

export const metadata: Metadata = {
  alternates: { canonical: '/help' },
  title: 'Help center',
  description: 'Answers about BULLION licenses, Networks, Powers, purchase and activation, your account and security.',
}

export default function Page() {
  return <HelpPage />
}
