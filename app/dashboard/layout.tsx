import './dashboard.css'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children
}

export const metadata = {
  title: 'BULLION Dashboard',
  robots: { index: false, follow: false },
}
