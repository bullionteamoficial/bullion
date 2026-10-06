import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'

export const metadata: Metadata = { title: 'Login | Bullion', robots: { index: false } }

export default function LoginPage() {
  return <AuthForm mode="login" />
}
