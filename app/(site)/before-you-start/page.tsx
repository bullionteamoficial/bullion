import type { Metadata } from 'next'
import { BeforeYouStartPage } from '@/components/pages/before-you-start'

export const metadata: Metadata = {
  alternates: { canonical: '/before-you-start' },
  title: 'Before you start',
  description: 'What you get with BULLION, how access works, payment, requirements, and the risks to know before you buy.',
}

export default function Page() {
  return <BeforeYouStartPage />
}
