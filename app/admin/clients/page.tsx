import Link from 'next/link'
import { ChevronLeft, ChevronRight, Filter, Search } from 'lucide-react'
import { AccessBadge, fieldClass } from '@/components/admin/feedback'
import { formatDate, formatPowers, type AccessState } from '@/lib/control-center-shared'
import { ADMIN_PAGE_SIZE, getAdminOverview, type LicenseStatus } from '@/lib/supabase/admin-overview'
import { getClientSummaries } from '@/lib/supabase/control-center'

const STATUSES: Array<{ value: LicenseStatus; label: string }> = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'active', label: 'Activa' },
  { value: 'expired', label: 'Vencida' },
  { value: 'future', label: 'Programada' },
  { value: 'revoked', label: 'Revocada' },
  { value: 'none', label: 'Sin licencia' },
]

export const metadata = { title: 'BULLION · Clientes' }

export default async function ClientsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const search = typeof params.search === 'string' ? params.search.slice(0, 120) : ''
  const requested = typeof params.status === 'string' ? params.status : 'all'
  const status = STATUSES.some((s) => s.value === requested) ? (requested as LicenseStatus) : 'all'
  const requestedPage = Number(typeof params.page === 'string' ? params.page : '1')
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1

  const overview = await getAdminOverview(search, status, page)
  const summaries = await getClientSummaries(overview.rows.map((row) => row.user_id))
  const pageLink = (next: number) =>
    `?${new URLSearchParams({ ...(search ? { search } : {}), ...(status !== 'all' ? { status } : {}), page: String(next) }).toString()}`

  return (
    <>
      <p className="eyebrow">Gestión de clientes</p>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Clientes</h1>

      <section className="card-premium mt-8 overflow-hidden rounded-2xl" aria-labelledby="clients-title">
        <div className="flex flex-col gap-4 border-b border-line p-5 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="clients-title" className="font-display text-xl font-semibold">
            {overview.totalFiltered} {overview.totalFiltered === 1 ? 'cliente' : 'clientes'}
          </h2>
          <form method="get" className="flex w-full min-w-0 flex-col gap-3 lg:w-auto lg:flex-row">
            <label className="relative block min-w-0 flex-1">
              <span className="sr-only">Buscar por correo</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input name="search" defaultValue={search} placeholder="Buscar por correo" className={`${fieldClass} pl-9 sm:w-64`} />
            </label>
            <label className="relative block min-w-0 flex-1">
              <span className="sr-only">Filtrar por estado de licencia</span>
              <Filter aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <select name="status" defaultValue={status} className={`${fieldClass} pl-9 sm:w-52`}>
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn-gold rounded-xl px-5 py-2.5 text-sm font-semibold">
              Aplicar
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-white/[0.02] text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 font-medium">Redes</th>
                <th className="px-5 py-3 font-medium">Poder</th>
                <th className="px-5 py-3 font-medium">Vence</th>
                <th className="px-5 py-3 text-right font-medium">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {overview.rows.map((row) => {
                const summary = summaries.get(row.user_id)
                const state = (summary?.access_state ?? 'none') as AccessState
                return (
                  <tr key={row.user_id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <p className="break-all font-medium text-foreground">{row.email ?? 'Sin correo'}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">Registro: {formatDate(row.registered_at)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <AccessBadge state={state} />
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">{summary?.networks.length ? summary.networks.join(' · ') : '—'}</td>
                    <td className="px-5 py-4 font-mono text-xs text-muted-foreground">{formatPowers(summary?.powers ?? [])}</td>
                    <td className="px-5 py-4 text-muted-foreground">{formatDate(row.expires_at)}</td>
                    <td className="px-5 py-4 text-right">
                      <Link href={`/admin/clients/${row.user_id}`} className="btn-ghost inline-block rounded-lg px-4 py-2 text-sm">
                        Gestionar
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {overview.rows.length === 0 && <p className="p-12 text-center text-muted-foreground">No hay clientes que coincidan con la búsqueda.</p>}
        </div>

        <footer className="flex flex-col gap-3 border-t border-line p-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            Página {page} · {ADMIN_PAGE_SIZE} por página
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link href={pageLink(page - 1)} className="btn-ghost inline-flex items-center gap-1 rounded-lg px-3 py-2">
                <ChevronLeft aria-hidden="true" className="size-4" /> Anterior
              </Link>
            ) : null}
            {overview.hasNextPage ? (
              <Link href={pageLink(page + 1)} className="btn-ghost inline-flex items-center gap-1 rounded-lg px-3 py-2">
                Siguiente <ChevronRight aria-hidden="true" className="size-4" />
              </Link>
            ) : null}
          </div>
        </footer>
      </section>
    </>
  )
}
