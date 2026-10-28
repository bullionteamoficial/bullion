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
    <div className="admin-shell min-h-screen">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_40%_at_100%_0%,rgb(214_175_98_/_0.07),transparent_70%),linear-gradient(rgb(255_255_255_/_0.015)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255_/_0.015)_1px,transparent_1px)] bg-[size:auto,56px_56px,56px_56px]" />
      <div className="relative mx-auto w-full max-w-7xl px-4 py-4 sm:px-8 sm:py-6 lg:px-12">
        <header className="flex min-w-0 flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#0d0e12]/85 p-3 shadow-[0_14px_40px_-30px_rgba(214,175,98,0.3)] backdrop-blur-lg sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-6">
            <BullionWordmark />
            <p className="flex items-center gap-2 text-xs text-muted-foreground lg:hidden">
              <ShieldCheck aria-hidden="true" className="size-4 text-gold" />
              Admin
            </p>
          </div>
          <AdminNav />
          <p className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-muted-foreground lg:flex">
            <ShieldCheck aria-hidden="true" className="size-4 text-gold/80" />
            <span className="font-mono tracking-wide">{user.email}</span>
          </p>
        </header>
        <main className="min-w-0 py-6 sm:py-8">{children}</main>
      </div>
    </div>
  )
}
