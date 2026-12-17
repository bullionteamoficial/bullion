import type { Metadata } from 'next'
import { PlansPage } from '@/components/pages/plans'

export const metadata: Metadata = {
  alternates: { canonical: '/plans', languages: { es: '/es/cloud-mining-barato', en: '/en/cloud-mining-barato' } },
  title: 'Cloud mining barato desde 49$',
  description:
    'Start your first Network for $49 the first month, then $99/month. Six Networks with Power x1 included, Multi-Chain for $495/month, Power x2 for an additional $99/month, and x4, x8 and x12 on request.',
}

export default function Page() {
  return <PlansPage />
}
