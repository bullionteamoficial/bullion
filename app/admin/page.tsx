import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { BullionWordmark } from '@/components/navbar'
import { requireAdmin } from '@/lib/supabase/admin'

export default async function AdminPage() {
  const user = await requireAdmin()

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-16 sm:px-8">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgb(212_171_90_/_0.12),transparent_38%)]" />
      <div className="relative w-full max-w-3xl">
        <header className="mb-8 flex items-center justify-between gap-6">
          <BullionWordmark />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Admin console</span>
        </header>

        <section className="card-premium rounded-3xl p-7 sm:p-10" aria-labelledby="admin-title">
          <div className="mb-10 flex size-12 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
            <ShieldCheck aria-hidden="true" />
          </div>

          <p className="eyebrow mb-4">Restricted access</p>
          <h1 id="admin-title" className="max-w-xl font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            BULLION administration
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            The secure foundation for administrative operations is active. Management tools will be introduced in a later stage.
          </p>

          <div className="gold-line my-10" />

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-sm text-foreground/80">
              <LockKeyhole aria-hidden="true" className="text-gold" />
              <span>Server-verified administrator session</span>
            </div>
            <p className="truncate font-mono text-xs text-muted-foreground" title={user.email ?? undefined}>
              {user.email ?? 'Authenticated administrator'}
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
