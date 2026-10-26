import Link from 'next/link'
import { getAdminOverview, ADMIN_PAGE_SIZE } from '@/lib/supabase/admin-overview'
import { getClientSummaries } from '@/lib/supabase/control-center'
import { formatDate } from '@/lib/control-center-shared'

export const metadata = { title: 'BULLION · Oportunidades comerciales' }

export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const params = await searchParams
  const parsed = Number(params.page ?? '1')
  const page = Number.isInteger(parsed) && parsed > 0 ? parsed : 1
  const overview = await getAdminOverview('', 'none', page)
  const summaries = await getClientSummaries(overview.rows.map(row => row.user_id))
  return (
    <>
      <p className="eyebrow">Seguimiento comercial</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">Oportunidades</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Usuarios registrados sin licencia. Revisá su estado de solicitud y ofrecé asistencia personalizada.
        No se envían mensajes automáticos desde esta pantalla.
      </p>
      <div className="mt-7 rounded-2xl border border-gold/30 bg-gold/[0.05] p-5">
        <p className="eyebrow">Cuentas sin licencia</p>
        <p className="mt-2 font-display text-3xl font-bold text-foreground">{overview.totalFiltered}</p>
      </div>
      <div className="mt-6 space-y-3">
        {overview.rows.map(row => {
          const summary = summaries.get(row.user_id)
          const label = summary?.request_status === 'pending' ? 'Solicitud pendiente'
            : summary?.request_status === 'approved' ? 'Solicitud aprobada'
            : summary?.request_status === 'rejected' ? 'Solicitud rechazada'
            : 'Sin solicitud'
          return (
            <article key={row.user_id} className="card-premium flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="break-all font-semibold text-foreground">{row.email ?? 'Sin correo'}</p>
                <p className="mt-1 text-xs text-muted-foreground">Registro: {formatDate(row.registered_at)} · {label}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {row.email ? <a href={'mailto:' + row.email + '?subject=' + encodeURIComponent('BULLION — Ayuda con tu licencia')} className="btn-ghost rounded-full px-4 py-2 text-xs">Escribir correo</a> : null}
                <Link href={'/admin/clients/' + row.user_id} className="btn-gold rounded-full px-4 py-2 text-xs font-semibold">Ver cliente</Link>
              </div>
            </article>
          )
        })}
        {overview.rows.length === 0 ? <p className="rounded-xl border border-white/10 p-8 text-center text-sm text-muted-foreground">No hay registros sin licencia en esta página.</p> : null}
      </div>
      <div className="mt-6 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Página {page} · {ADMIN_PAGE_SIZE} por página</span>
        <div className="flex gap-3">
          {page > 1 ? <Link href={'?page=' + (page - 1)} className="text-gold">Anterior</Link> : null}
          {overview.hasNextPage ? <Link href={'?page=' + (page + 1)} className="text-gold">Siguiente</Link> : null}
        </div>
      </div>
    </>
  )
}
