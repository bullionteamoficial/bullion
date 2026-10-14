import { ShieldCheck } from 'lucide-react'
import { AdminNav } from '@/components/admin/admin-nav'
import { BullionWordmark } from '@/components/navbar'
import { requireAdmin } from '@/lib/supabase/admin'

export const metadata = {
  title: 'BULLION · Centro de control',
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin()

  return (
    <div className="min-h-screen bg-background">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgb(212_171_90_/_0.12),transparent_35%)]" />
      <div className="relative mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-12">
        <header className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center justify-between gap-6">
            <BullionWordmark />
            <p className="flex items-center gap-2 text-xs text-muted-foreground md:hidden">
              <ShieldCheck aria-hidden="true" className="size-4 text-gold" />
              Admin
            </p>
          </div>
          <AdminNav />
          <p className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
            <ShieldCheck aria-hidden="true" className="size-4 text-gold" />
            <span className="font-mono uppercase tracking-wider">{user.email}</span>
          </p>
        </header>
        <main className="py-8">{children}</main>
      </div>
    </div>
  )
}
