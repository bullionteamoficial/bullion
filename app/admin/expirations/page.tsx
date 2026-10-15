import Link from 'next/link'
import { formatDate } from '@/lib/control-center-shared'
import { getExpirations, type ExpirationItem } from '@/lib/supabase/control-center'

const WINDOWS = [7, 15, 30, 60, 90]

export const metadata = { title: 'BULLION · Vencimientos' }

function ExpirationTable({ items, empty, lapsed }: { items: ExpirationItem[]; empty: string; lapsed?: boolean }) {
  if (items.length === 0) return <p className="p-8 text-center text-sm text-muted-foreground">{empty}</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="bg-white/[0.02] text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="px-5 py-3 font-medium">Cliente</th>
            <th className="px-5 py-3 font-medium">{lapsed ? 'Venció' : 'Vence'}</th>
            <th className="px-5 py-3 font-medium">{lapsed ? 'Hace' : 'Quedan'}</th>
            <th className="px-5 py-3 text-right font-medium">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((item) => {
            const days = Math.abs(item.days_left)
            const urgent = !lapsed && item.days_left <= 7
            return (
              <tr key={item.license_id} className="hover:bg-white/[0.02]">
                <td className="break-all px-5 py-4 font-medium text-foreground">{item.email}</td>
                <td className="px-5 py-4 text-muted-foreground">{formatDate(item.expires_at)}</td>
                <td className={`px-5 py-4 ${urgent ? 'font-medium text-amber-200' : 'text-muted-foreground'}`}>
                  {days} {days === 1 ? 'día' : 'días'}
                </td>
                <td className="px-5 py-4 text-right">
                  <Link href={`/admin/clients/${item.user_id}`} className="btn-ghost inline-block rounded-lg px-4 py-2 text-sm">
                    {lapsed ? 'Reactivar' : 'Renovar'}
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default async function ExpirationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const requested = Number(typeof params.days === 'string' ? params.days : '30')
  const days = WINDOWS.includes(requested) ? requested : 30
  const [upcoming, lapsed] = await Promise.all([getExpirations('upcoming', days), getExpirations('lapsed')])

  return (
    <>
      <p className="eyebrow">Seguimiento de renovaciones</p>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Vencimientos</h1>

      <section className="card-premium mt-8 overflow-hidden rounded-2xl" aria-labelledby="upcoming-title">
        <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="upcoming-title" className="font-display text-xl font-semibold">
            Próximos a vencer ({upcoming.length})
          </h2>
          <nav aria-label="Ventana de días" className="flex flex-wrap gap-2">
            {WINDOWS.map((w) => (
              <Link
                key={w}
                href={`/admin/expirations?days=${w}`}
                aria-current={days === w ? 'page' : undefined}
                className={`rounded-full border px-3 py-1 text-xs ${days === w ? 'border-gold/50 bg-gold/10 text-gold' : 'border-white/15 text-muted-foreground hover:text-foreground'}`}
              >
                {w} días
              </Link>
            ))}
          </nav>
        </div>
        <ExpirationTable items={upcoming} empty={`Ninguna licencia vence en los próximos ${days} días.`} />
      </section>

      <section className="card-premium mt-6 overflow-hidden rounded-2xl" aria-labelledby="lapsed-title">
        <div className="border-b border-line p-5">
          <h2 id="lapsed-title" className="font-display text-xl font-semibold">
            Vencidas sin renovar ({lapsed.length})
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Clientes cuya última licencia terminó y no tienen otra activa.</p>
        </div>
        <ExpirationTable items={lapsed} empty="No hay licencias vencidas pendientes de renovar." lapsed />
      </section>
    </>
  )
}
