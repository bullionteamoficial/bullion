import { CalendarDays, ChevronLeft, ChevronRight, CircleDollarSign, Filter, Search, ShieldCheck, Users, X } from 'lucide-react'
import { BullionWordmark } from '@/components/navbar'
import { requireAdmin } from '@/lib/supabase/admin'
import { ADMIN_PAGE_SIZE, getAdminOverview, type LicenseStatus } from '@/lib/supabase/admin-overview'

const statuses: Array<{ value: LicenseStatus; label: string }> = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'active', label: 'Activa' },
  { value: 'expired', label: 'Vencida' },
  { value: 'future', label: 'Programada' },
  { value: 'revoked', label: 'Revocada' },
  { value: 'none', label: 'Sin licencia' },
]

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value))
}

function statusLabel(status: Exclude<LicenseStatus, 'all'>) {
  const labels: Record<Exclude<LicenseStatus, 'all'>, string> = {
    active: 'Activa',
    expired: 'Vencida',
    future: 'Programada',
    revoked: 'Revocada',
    none: 'Sin licencia',
  }
  return labels[status]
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
            <p className="eyebrow mt-10">Centro de control / gestión de clientes</p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">Resumen de clientes</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">Una vista precisa y serena de la red BULLION. Cada cifra proviene de las cuentas y del registro de licencias en tiempo real.</p>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="text-gold" />
            <span className="font-mono text-xs uppercase tracking-wider">Administrador verificado · {user.email}</span>
          </div>
        </header>

        <section className="mt-8 grid gap-4 md:grid-cols-3" aria-label="Métricas del resumen">
          {[
            { label: 'Clientes registrados', value: overview.metrics.totalClients, icon: Users },
            { label: 'Licencias activas', value: overview.metrics.activeLicenses, icon: CircleDollarSign },
            { label: 'Licencias vencidas', value: overview.metrics.expiredLicenses, icon: CalendarDays },
          ].map(({ label, value, icon: Icon }) => (
            <article className="card-premium rounded-2xl p-5" key={label}>
              <div className="flex items-center justify-between"><span className="eyebrow">{label}</span><Icon aria-hidden="true" className="text-gold" /></div>
              <p className="mt-5 font-display text-4xl font-semibold text-foreground">{value}</p>
            </article>
          ))}
        </section>

        <section className="card-premium mt-8 overflow-hidden rounded-2xl" aria-labelledby="clients-title">
          <div className="flex flex-col gap-5 border-b border-line p-5 lg:flex-row lg:items-end lg:justify-between">
            <div><p className="eyebrow">Directorio en tiempo real</p><h2 id="clients-title" className="mt-2 font-display text-2xl font-semibold">Clientes y licencias</h2></div>
            <form className="flex flex-col gap-3 sm:flex-row" method="get">
              <label className="relative block"><span className="sr-only">Buscar por correo</span><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input className="auth-input pl-10 sm:w-64" name="search" defaultValue={search} placeholder="Buscar por correo" /></label>
              <label className="relative block"><span className="sr-only">Filtrar estado de licencia</span><Filter aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><select className="auth-input appearance-none pl-10 pr-9" name="status" defaultValue={status}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
              <button className="btn-gold rounded-xl px-5 py-3 text-sm font-semibold" type="submit">Aplicar</button>
            </form>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-white/[0.02] text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-4 font-medium">Cliente</th><th className="px-5 py-4 font-medium">ID de usuario</th><th className="px-5 py-4 font-medium">Fecha de registro</th><th className="px-5 py-4 font-medium">Licencia</th><th className="px-5 py-4 font-medium">Vencimiento</th></tr></thead><tbody className="divide-y divide-line">{overview.rows.map((client) => <tr key={client.user_id} className={`transition-colors hover:bg-white/[0.025] ${selectedClientId === client.user_id ? 'bg-gold/[0.06]' : ''}`}><td className="px-5 py-4 font-medium text-foreground"><a className="transition-colors hover:text-gold" href={`?${clientQuery(client.user_id)}`}>{client.email ?? 'Sin correo'}</a></td><td className="px-5 py-4 font-mono text-xs text-muted-foreground">{client.user_id}</td><td className="px-5 py-4 text-muted-foreground">{formatDate(client.registered_at)}</td><td className="px-5 py-4"><span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs text-gold">{statusLabel(client.license_status)}</span></td><td className="px-5 py-4 text-muted-foreground">{formatDate(client.expires_at)}</td></tr>)}</tbody></table>
            {overview.rows.length === 0 && <p className="p-12 text-center text-muted-foreground">No hay clientes que coincidan con la vista seleccionada.</p>}
          </div>
          <footer className="flex items-center justify-between border-t border-line p-5 text-sm text-muted-foreground"><span>Página {page}</span><div className="flex gap-2"><a aria-disabled={page <= 1} className={`btn-ghost rounded-lg px-3 py-2 ${page <= 1 ? 'pointer-events-none opacity-40' : ''}`} href={`?${query(page - 1)}`}><ChevronLeft aria-hidden="true" /></a><a aria-disabled={!overview.hasNextPage} className={`btn-ghost rounded-lg px-3 py-2 ${!overview.hasNextPage ? 'pointer-events-none opacity-40' : ''}`} href={`?${query(page + 1)}`}><ChevronRight aria-hidden="true" /></a></div></footer>
        </section>

        {selectedClient && (
          <section className="card-premium mt-6 rounded-2xl p-5 sm:p-7" aria-labelledby="client-detail-title">
            <div className="flex flex-col gap-5 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="eyebrow">Cliente seleccionado</p>
                <h2 id="client-detail-title" className="mt-2 font-display text-2xl font-semibold">Detalle del cliente</h2>
                <p className="mt-2 text-sm text-muted-foreground">Contexto administrativo de solo lectura. Esta vista no modifica ningún registro de licencias.</p>
              </div>
              <a aria-label="Cerrar detalle del cliente" className="btn-ghost inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm" href={`?${query(page)}`}><X aria-hidden="true" className="h-4 w-4" />Cerrar</a>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div><p className="eyebrow">Correo electrónico</p><p className="mt-2 break-all text-sm text-foreground">{selectedClient.email ?? 'Sin correo'}</p></div>
              <div><p className="eyebrow">ID de usuario</p><p className="mt-2 break-all font-mono text-xs text-muted-foreground">{selectedClient.user_id}</p></div>
              <div><p className="eyebrow">Fecha de registro</p><p className="mt-2 text-sm text-foreground">{formatDate(selectedClient.registered_at)}</p></div>
              <div><p className="eyebrow">Estado de acceso</p><p className="mt-2 text-sm text-gold">{statusLabel(selectedClient.license_status)}</p></div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-xl border border-line bg-white/[0.02] p-5">
                <p className="eyebrow">Gestión de licencias</p>
                <p className="mt-2 text-sm text-muted-foreground">Las acciones operativas se prepararán para un flujo de trabajo futuro en el servidor.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {['Activar licencia', 'Renovar licencia', 'Revocar licencia'].map((action) => <button className="btn-ghost cursor-not-allowed rounded-lg px-4 py-2 text-sm opacity-50" disabled key={action} type="button">{action}<span className="ml-2 text-[10px] uppercase tracking-wider">Próximamente</span></button>)}
                </div>
              </div>
              <div className="rounded-xl border border-line bg-white/[0.02] p-5">
                <p className="eyebrow">Historial de licencias</p>
                <p className="mt-3 text-sm text-muted-foreground">No se ha cargado historial en esta fase de preparación de solo lectura.</p>
                <p className="mt-4 text-xs uppercase tracking-wider text-gold/80">Sin registros simulados</p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-gold/20 bg-gold/[0.05] p-4 text-sm text-muted-foreground">
              Vencimiento actual: <span className="text-foreground">{formatDate(selectedClient.expires_at)}</span>. Las acciones futuras requerirán una verificación de autorización en el servidor y un paso de confirmación explícito.
            </div>
          </section>
        )}

        <footer className="flex flex-wrap gap-6 py-8 text-xs uppercase tracking-widest text-muted-foreground"><span>Redes · Reservado</span><span>Poderes · Reservado</span><span>Retiros · Reservado</span><span>Configuración · Reservado</span></footer>
      </div>
    </main>
  )
}
