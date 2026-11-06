import Link from 'next/link'
import { AlarmClock, BarChart3, CalendarClock, CircleDollarSign, Inbox, UserX, Users } from 'lucide-react'
import { HistoryList } from '@/components/admin/history-list'
import { RequestBadge } from '@/components/admin/feedback'
import { formatDate, formatDateTime } from '@/lib/control-center-shared'
import { getAdminOverview } from '@/lib/supabase/admin-overview'
import { getControlMetrics, getExpirations, getHistory, getRequests } from '@/lib/supabase/control-center'

export default async function AdminHomePage() {
  const [overview, control, pending, upcoming, history] = await Promise.all([
    getAdminOverview('', 'all', 1),
    getControlMetrics(),
    getRequests('pending', 1),
    getExpirations('upcoming', 30),
    getHistory(null, 8),
  ])

  const cards = [
    { label: 'Clientes registrados', value: overview.metrics.totalClients, icon: Users, href: '/admin/clients' },
    { label: 'Licencias activas', value: overview.metrics.activeLicenses, icon: CircleDollarSign, href: '/admin/clients?status=active' },
    { label: 'Solicitudes pendientes', value: control.pendingRequests, icon: Inbox, href: '/admin/requests', highlight: control.pendingRequests > 0 },
    { label: 'Registros sin licencia', value: control.clientsWithoutLicense, icon: UserX, href: '/admin/oportunidades', highlight: control.clientsWithoutLicense > 0 },
    { label: 'Vencen en 7 días', value: control.expiring7d, icon: AlarmClock, href: '/admin/expirations?days=7', highlight: control.expiring7d > 0 },
    { label: 'Vencen en 30 días', value: control.expiring30d, icon: CalendarClock, href: '/admin/expirations?days=30' },
    { label: 'Licencias vencidas', value: overview.metrics.expiredLicenses, icon: UserX, href: '/admin/expirations' },
  ]

  return (
    <>
      <p className="eyebrow">Centro de control</p>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Resumen operativo</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Qué requiere tu atención hoy: solicitudes por revisar, licencias por vencer y la última actividad administrativa.
      </p>

      <section aria-label="Métricas" className="mt-8 grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, href, highlight }) => (
          <Link key={label} href={href} className={`card-premium rounded-2xl p-5 ${highlight ? 'border-gold/50' : ''}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="eyebrow">{label}</span>
              <Icon aria-hidden="true" className="size-5 shrink-0 text-gold" />
            </div>
            <p className="mt-4 font-display text-4xl font-semibold text-foreground">{value}</p>
          </Link>
        ))}
      </section>

      <Link href="/admin/embudo" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-gold/[0.05] p-4 transition hover:border-gold/60 hover:bg-gold/[0.08] sm:p-5">
        <span className="flex items-center gap-3">
          <BarChart3 className="size-6 shrink-0 text-gold" aria-hidden="true"/>
          <span>
            <span className="block text-sm font-bold text-foreground">Embudo comercial</span>
            <span className="mt-1 block text-xs text-muted-foreground">Registros → solicitudes → clientes pagos. Métricas reales y evolución por período.</span>
          </span>
        </span>
        <span className="text-sm font-semibold text-gold">Ver métricas →</span>
      </Link>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card-premium rounded-2xl p-5" aria-labelledby="pending-title">
          <div className="flex items-center justify-between">
            <h2 id="pending-title" className="font-display text-lg font-semibold">
              Solicitudes pendientes
            </h2>
            <Link href="/admin/requests" className="text-sm text-gold hover:text-gold-light">
              Ver todas
            </Link>
          </div>
          {pending.rows.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">No hay solicitudes pendientes.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {pending.rows.slice(0, 5).map((request) => (
                <li key={request.id}>
                  <Link href="/admin/requests" className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{request.email}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {request.requested_networks.join(', ')} · {formatDateTime(request.created_at)}
                      </p>
                    </div>
                    <RequestBadge status={request.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card-premium rounded-2xl p-5" aria-labelledby="expiring-title">
          <div className="flex items-center justify-between">
            <h2 id="expiring-title" className="font-display text-lg font-semibold">
              Próximos vencimientos
            </h2>
            <Link href="/admin/expirations" className="text-sm text-gold hover:text-gold-light">
              Ver todos
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">Ninguna licencia vence en los próximos 30 días.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {upcoming.slice(0, 5).map((item) => (
                <li key={item.license_id}>
                  <Link href={`/admin/clients/${item.user_id}`} className="flex items-center justify-between gap-4 py-3">
                    <p className="truncate text-sm font-medium text-foreground">{item.email}</p>
                    <p className="shrink-0 text-xs text-muted-foreground">
                      {item.days_left === 1 ? 'mañana' : `en ${item.days_left} días`} · {formatDate(item.expires_at)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card-premium mt-6 rounded-2xl p-5" aria-labelledby="activity-title">
        <h2 id="activity-title" className="font-display text-lg font-semibold">
          Actividad reciente
        </h2>
        <HistoryList items={history} showClient />
      </section>
    </>
  )
}
