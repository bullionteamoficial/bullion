import Link from 'next/link'
import { Notice, RequestBadge, AccessBadge } from '@/components/admin/feedback'
import { ReviewForm } from '@/components/admin/review-form'
import { formatDateTime, formatPowers } from '@/lib/control-center-shared'
import { getRequests, REQUESTS_PAGE_SIZE } from '@/lib/supabase/control-center'

const FILTERS = [
  { value: 'pending', label: 'Pendientes' },
  { value: 'approved', label: 'Aprobadas' },
  { value: 'rejected', label: 'Rechazadas' },
  { value: 'all', label: 'Todas' },
]

export const metadata = { title: 'BULLION · Solicitudes' }

export default async function RequestsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const requested = typeof params.status === 'string' ? params.status : 'pending'
  const status = FILTERS.some((f) => f.value === requested) ? requested : 'pending'
  const requestedPage = Number(typeof params.page === 'string' ? params.page : '1')
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const { rows, total, hasNextPage } = await getRequests(status, page)

  return (
    <>
      <p className="eyebrow">Altas de clientes</p>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Solicitudes de acceso</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Aprobar una solicitud no activa la licencia por sí solo: puedes aprobarla, asignar lo solicitado y activar la licencia en un único paso, o hacerlo después desde la ficha del cliente.
      </p>

      <div className="mt-8">
        <Notice ok={typeof params.ok === 'string' ? params.ok : undefined} error={typeof params.error === 'string' ? params.error : undefined} />
      </div>

      <nav aria-label="Filtrar solicitudes" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={`/admin/requests?status=${f.value}`}
            aria-current={status === f.value ? 'page' : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm ${status === f.value ? 'border-gold/50 bg-gold/10 text-gold' : 'border-white/15 text-muted-foreground hover:text-foreground'}`}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      <p className="mt-4 text-sm text-muted-foreground">
        {total} {total === 1 ? 'solicitud' : 'solicitudes'}
      </p>

      <ul className="mt-4 space-y-4">
        {rows.map((request) => (
          <li key={request.id} className="card-premium rounded-2xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/admin/clients/${request.user_id}`} className="break-all font-medium text-foreground hover:text-gold">
                  {request.email}
                </Link>
                <p className="mt-1 text-xs text-muted-foreground">Enviada el {formatDateTime(request.created_at)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {request.message?.includes('Oferta Welcome solicitada') ? (
                  <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-gold">
                    Welcome · validar elegibilidad
                  </span>
                ) : null}
                <AccessBadge state={request.access_state} />
                <RequestBadge status={request.status} />
              </div>
            </div>

            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="eyebrow">Redes solicitadas</dt>
                <dd className="mt-1 text-foreground">{request.requested_networks.join(' · ') || '—'}</dd>
              </div>
              <div>
                <dt className="eyebrow">Poder solicitado</dt>
                <dd className="mt-1 font-mono text-foreground">{formatPowers(request.requested_powers)}</dd>
              </div>
              {request.message ? (
                <div className="sm:col-span-2">
                  <dt className="eyebrow">Mensaje del cliente</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-muted-foreground">{request.message}</dd>
                </div>
              ) : null}
              {request.status !== 'pending' ? (
                <div className="sm:col-span-2">
                  <dt className="eyebrow">Revisión · {formatDateTime(request.reviewed_at)}</dt>
                  <dd className="mt-1 text-muted-foreground">{request.admin_note ?? 'Sin nota.'}</dd>
                </div>
              ) : null}
            </dl>

            {request.status === 'pending' ? <ReviewForm request={request} returnTo="list" /> : null}
          </li>
        ))}
      </ul>

      {rows.length === 0 ? <p className="card-premium mt-4 rounded-2xl p-10 text-center text-muted-foreground">No hay solicitudes en esta vista.</p> : null}

      <div className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Página {page} · {REQUESTS_PAGE_SIZE} por página
        </span>
        <div className="flex gap-2">
          {page > 1 ? (
            <Link href={`/admin/requests?status=${status}&page=${page - 1}`} className="btn-ghost rounded-lg px-3 py-2">
              Anterior
            </Link>
          ) : null}
          {hasNextPage ? (
            <Link href={`/admin/requests?status=${status}&page=${page + 1}`} className="btn-ghost rounded-lg px-3 py-2">
              Siguiente
            </Link>
          ) : null}
        </div>
      </div>
    </>
  )
}
