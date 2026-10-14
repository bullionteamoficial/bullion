import type { Metadata } from 'next'
import { PlansPage } from '@/components/pages/plans'

export const metadata: Metadata = {
  title: 'Plans & Powers',
  description:
    'Six Networks from $40/month with Power x1 included, Multi-Chain for $200/month, and optional Powers x2, x4, x8 and x12.',
}

export default function Page() {
  return <PlansPage />
}
