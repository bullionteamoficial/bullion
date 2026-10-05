import type { Metadata } from 'next'
import { ComingSoon } from '@/components/coming-soon'

export const metadata: Metadata = {
  title: 'Create Account | Bullion',
  robots: { index: false },
}

export default function RegisterPage() {
  return <ComingSoon kind="register" />
}
