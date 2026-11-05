import type { Metadata } from 'next'
import { ContactPage } from '@/components/pages/contact'

export const metadata: Metadata = {
  alternates: { canonical: '/contact' },
  title: 'Contact',
  description: 'Talk to BullionTeam on the official Telegram channel to buy a license, ask about Powers or get account help.',
}

export default function Page() {
  return <ContactPage />
}
