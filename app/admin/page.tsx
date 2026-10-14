import { CalendarDays, ChevronLeft, ChevronRight, CircleDollarSign, Filter, Search, ShieldCheck, Users, X } from 'lucide-react'
import { BullionWordmark } from '@/components/navbar'
import { requireAdmin } from '@/lib/supabase/admin'
import { ADMIN_PAGE_SIZE, getAdminOverview, type LicenseStatus } from '@/lib/supabase/admin-overview'

const statuses: Array<{ value: LicenseStatus; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
  { value: 'future', label: 'Future' },
  { value: 'revoked', label: 'Revoked' },
  { value: 'none', label: 'No license' },
]

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(value))
}

function statusLabel(status: Exclude<LicenseStatus, 'all'>) {
  return status === 'none' ? 'No license' : status[0].toUpperCase() + status.slice(1)
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireAdmin()
  const params = await searchParams
  const search = typeof params.search === 'string' ? params.search : ''
  const requestedStatus = typeof params.status === 'string' ? params.status : 'all'
  const status = statuses.some((item) => item.value === requestedStatus) ? (requestedStatus as LicenseStatus) : 'all'
  const requestedPage = Number(typeof params.page === 'string' ? params.page : '1')
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const overview = await getAdminOverview(search, status, page)
  const selectedClientId = typeof params.client === 'string' ? params.client : ''
  const selectedClient = overview.rows.find((client) => client.user_id === selectedClientId) ?? null
  const query = (nextPage: number) => new URLSearchParams({ ...(search ? { search } : {}), ...(status !== 'all' ? { status } : {}), page: String(nextPage) }).toString()
  const clientQuery = (clientId: string) => new URLSearchParams({ ...(search ? { search } : {}), ...(status !== 'all' ? { status } : {}), page: String(page), client: clientId }).toString()

  return (
    <main className="min-h-screen bg-background px-5 py-8 sm:px-8 lg:px-12">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgb(212_171_90_/_0.12),transparent_35%)]" />
      <div className="relative mx-auto max-w-7xl">
        <header className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <BullionWordmark />
            <p className="eyebrow mt-10">Command center / client intelligence</p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">Client overview</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">A quiet, precise view of the BULLION network. Every figure is sourced from the live account and license ledger.</p>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="text-gold" />
            <span className="font-mono text-xs uppercase tracking-wider">Verified admin · {user.email}</span>
          </div>
        </header>

        <section className="mt-8 grid gap-4 md:grid-cols-3" aria-label="Overview metrics">
          {[
            { label: 'Total clients', value: overview.metrics.totalClients, icon: Users },
            { label: 'Active licenses', value: overview.metrics.activeLicenses, icon: CircleDollarSign },
            { label: 'Expired licenses', value: overview.metrics.expiredLicenses, icon: CalendarDays },
          ].map(({ label, value, icon: Icon }) => (
            <article className="card-premium rounded-2xl p-5" key={label}>
              <div className="flex items-center justify-between"><span className="eyebrow">{label}</span><Icon aria-hidden="true" className="text-gold" /></div>
              <p className="mt-5 font-display text-4xl font-semibold text-foreground">{value}</p>
            </article>
          ))}
        </section>

        <section className="card-premium mt-8 overflow-hidden rounded-2xl" aria-labelledby="clients-title">
          <div className="flex flex-col gap-5 border-b border-line p-5 lg:flex-row lg:items-end lg:justify-between">
            <div><p className="eyebrow">Live directory</p><h2 id="clients-title" className="mt-2 font-display text-2xl font-semibold">Clients & licenses</h2></div>
            <form className="flex flex-col gap-3 sm:flex-row" method="get">
              <label className="relative block"><span className="sr-only">Search by email</span><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input className="auth-input pl-10 sm:w-64" name="search" defaultValue={search} placeholder="Search email" /></label>
              <label className="relative block"><span className="sr-only">Filter license status</span><Filter aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><select className="auth-input appearance-none pl-10 pr-9" name="status" defaultValue={status}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
              <button className="btn-gold rounded-xl px-5 py-3 text-sm font-semibold" type="submit">Apply</button>
            </form>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-white/[0.02] text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-4 font-medium">Client</th><th className="px-5 py-4 font-medium">User ID</th><th className="px-5 py-4 font-medium">Registered</th><th className="px-5 py-4 font-medium">License</th><th className="px-5 py-4 font-medium">Expires</th></tr></thead><tbody className="divide-y divide-line">{overview.rows.map((client) => <tr key={client.user_id} className={`transition-colors hover:bg-white/[0.025] ${selectedClientId === client.user_id ? 'bg-gold/[0.06]' : ''}`}><td className="px-5 py-4 font-medium text-foreground"><a className="transition-colors hover:text-gold" href={`?${clientQuery(client.user_id)}`}>{client.email ?? 'No email'}</a></td><td className="px-5 py-4 font-mono text-xs text-muted-foreground">{client.user_id}</td><td className="px-5 py-4 text-muted-foreground">{formatDate(client.registered_at)}</td><td className="px-5 py-4"><span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs text-gold">{statusLabel(client.license_status)}</span></td><td className="px-5 py-4 text-muted-foreground">{formatDate(client.expires_at)}</td></tr>)}</tbody></table>
            {overview.rows.length === 0 && <p className="p-12 text-center text-muted-foreground">No clients match the selected view.</p>}
          </div>
          <footer className="flex items-center justify-between border-t border-line p-5 text-sm text-muted-foreground"><span>Page {page}</span><div className="flex gap-2"><a aria-disabled={page <= 1} className={`btn-ghost rounded-lg px-3 py-2 ${page <= 1 ? 'pointer-events-none opacity-40' : ''}`} href={`?${query(page - 1)}`}><ChevronLeft aria-hidden="true" /></a><a aria-disabled={!overview.hasNextPage} className={`btn-ghost rounded-lg px-3 py-2 ${!overview.hasNextPage ? 'pointer-events-none opacity-40' : ''}`} href={`?${query(page + 1)}`}><ChevronRight aria-hidden="true" /></a></div></footer>
        </section>

        {selectedClient && (
          <section className="card-premium mt-6 rounded-2xl p-5 sm:p-7" aria-labelledby="client-detail-title">
            <div className="flex flex-col gap-5 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="eyebrow">Selected client</p>
                <h2 id="client-detail-title" className="mt-2 font-display text-2xl font-semibold">Client detail</h2>
                <p className="mt-2 text-sm text-muted-foreground">Read-only administrative context. No license records are changed from this view.</p>
              </div>
              <a aria-label="Close client detail" className="btn-ghost inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm" href={`?${query(page)}`}><X aria-hidden="true" className="h-4 w-4" />Close</a>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div><p className="eyebrow">Email</p><p className="mt-2 break-all text-sm text-foreground">{selectedClient.email ?? 'No email'}</p></div>
              <div><p className="eyebrow">User ID</p><p className="mt-2 break-all font-mono text-xs text-muted-foreground">{selectedClient.user_id}</p></div>
              <div><p className="eyebrow">Registered</p><p className="mt-2 text-sm text-foreground">{formatDate(selectedClient.registered_at)}</p></div>
              <div><p className="eyebrow">Access status</p><p className="mt-2 text-sm text-gold">{statusLabel(selectedClient.license_status)}</p></div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-xl border border-line bg-white/[0.02] p-5">
                <p className="eyebrow">License management</p>
                <p className="mt-2 text-sm text-muted-foreground">Operational actions are prepared for a future server-side workflow.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {['Activate license', 'Renew license', 'Revoke license'].map((action) => <button className="btn-ghost cursor-not-allowed rounded-lg px-4 py-2 text-sm opacity-50" disabled key={action} type="button">{action}<span className="ml-2 text-[10px] uppercase tracking-wider">Soon</span></button>)}
                </div>
              </div>
              <div className="rounded-xl border border-line bg-white/[0.02] p-5">
                <p className="eyebrow">License history</p>
                <p className="mt-3 text-sm text-muted-foreground">No history is loaded in this read-only preparation phase.</p>
                <p className="mt-4 text-xs uppercase tracking-wider text-gold/80">No simulated records</p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-gold/20 bg-gold/[0.05] p-4 text-sm text-muted-foreground">
              Current expiration: <span className="text-foreground">{formatDate(selectedClient.expires_at)}</span>. Future actions will require a server-side authorization check and an explicit confirmation step.
            </div>
          </section>
        )}

        <footer className="flex flex-wrap gap-6 py-8 text-xs uppercase tracking-widest text-muted-foreground"><span>Networks · Reserved</span><span>Powers · Reserved</span><span>Withdrawals · Reserved</span><span>Settings · Reserved</span></footer>
      </div>
    </main>
  )
}
