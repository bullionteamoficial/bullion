import Link from 'next/link'
import { HISTORY_ACTION_LABELS, formatDate, formatDateTime, formatPowers, formatWindow } from '@/lib/control-center-shared'
import type { HistoryItem } from '@/lib/supabase/control-center'

function describe(item: HistoryItem) {
  const d = item.details ?? {}
  const list = (value: unknown) => (Array.isArray(value) && value.length > 0 ? value.join(', ') : 'ninguna')
  switch (item.action) {
    case 'activate':
    case 'renew':
      return d.expires_at ? `Vence el ${formatDate(String(d.expires_at))}` : null
    case 'networks_updated':
      return `Redes: ${list(d.networks)}`
    case 'powers_updated': {
      const powers = Array.isArray(d.powers) ? (d.powers as number[]) : []
      return `Poderes: ${formatPowers(powers)}${d.expires_at ? ` hasta ${formatDate(String(d.expires_at))}` : ''}`
    }
    case 'dashboard_updated':
      return `Objetivo ${d.hit_target_usd} USD en ${formatWindow(Number(d.hit_window_minutes))} · retiros ${d.withdrawals_enabled ? 'habilitados' : 'bloqueados'}`
    case 'demo_recording_initial_value_updated':
      return `Valor inicial: USD ${d.value}`
    case 'request_created':
      return `Redes solicitadas: ${list(d.networks)}`
    case 'request_approved':
    case 'request_rejected':
      return typeof d.note === 'string' ? `Nota: ${d.note}` : null
    default:
      return null
  }
}

export function HistoryList({ items, showClient = false }: { items: HistoryItem[]; showClient?: boolean }) {
  if (items.length === 0) {
    return <p className="py-6 text-sm text-muted-foreground">Todavía no hay actividad registrada.</p>
  }
  return (
    <ol className="divide-y divide-line">
      {items.map((item, index) => {
        const detail = describe(item)
        return (
          <li key={`${item.occurred_at}-${item.action}-${index}`} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div>
              <p className="text-sm font-medium text-foreground">{HISTORY_ACTION_LABELS[item.action] ?? item.action}</p>
              {detail ? <p className="mt-0.5 text-sm text-muted-foreground">{detail}</p> : null}
              {showClient && item.client_email ? (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Cliente:{' '}
                  <Link className="text-gold hover:text-gold-light" href={`/admin/clients/${item.client_user_id}`}>
                    {item.client_email}
                  </Link>
                </p>
              ) : null}
            </div>
            <div className="shrink-0 text-xs text-muted-foreground sm:text-right">
              <p>{formatDateTime(item.occurred_at)}</p>
              <p>{item.actor_email ? `por ${item.actor_email}` : 'sistema'}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
