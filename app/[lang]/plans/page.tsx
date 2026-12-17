import type { Metadata } from 'next'
import { PlansPage } from '@/components/pages/plans'

export const metadata: Metadata = {
  title: 'Plans and Powers | Bullion',
  description: 'Cloud mining desde 49$ el primer mes, sin permanencia y sin hardware.',
}

export default function Page() {
  return <PlansPage />
}
