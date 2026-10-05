import type { Metadata } from 'next'
import { ComingSoon } from '@/components/coming-soon'

export const metadata: Metadata = {
  title: 'Login | Bullion',
  robots: { index: false },
}

export default function LoginPage() {
  return <ComingSoon kind="login" />
}
