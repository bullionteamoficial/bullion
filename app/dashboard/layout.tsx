import { LanguageProvider } from '@/components/language-provider'
import './dashboard.css'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <LanguageProvider storageKey="bullion-dashboard-language">{children}</LanguageProvider>
}

export const metadata = {
  title: 'BULLION Dashboard',
  robots: { index: false, follow: false },
}
