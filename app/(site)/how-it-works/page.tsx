import type { Metadata } from 'next'
import { HowItWorksPage } from '@/components/pages/how-it-works'

export const metadata: Metadata = {
  title: 'How it works',
  description:
    'From creating your free account to opening your Dashboard: how BULLION licenses, Networks and Powers work.',
}

export default function Page() {
  return <HowItWorksPage />
}
