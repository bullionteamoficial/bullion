import type { Metadata } from 'next'
import { PlansPage } from '@/components/pages/plans'

export const metadata: Metadata = {
  alternates: { canonical: '/plans' },
  title: 'Plans & Powers',
  description:
    'Six Networks from $99/month with Power x1 included, Multi-Chain for $495/month, Power x2 for an additional $500/month, and optional x4, x8 and x12.',
}

export default function Page() {
  return <PlansPage />
}
