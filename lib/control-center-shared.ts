export const NETWORK_OPTIONS = ['BTC', 'ETH', 'SOL', 'LTC', 'DOGE', 'XMR'] as const
export const POWER_OPTIONS = [2, 4, 8, 12] as const

export type NetworkCode = (typeof NETWORK_OPTIONS)[number]
export type PowerOption = (typeof POWER_OPTIONS)[number]

export type AccessState = 'none' | 'pending' | 'approved' | 'rejected' | 'active' | 'expired' | 'revoked'

export const ACCESS_STATE_LABELS: Record<AccessState, string> = {
  none: 'Sin solicitud',
  pending: 'Solicitud pendiente',
  approved: 'Aprobado, sin licencia',
  rejected: 'Solicitud rechazada',
  active: 'Licencia activa',
  expired: 'Licencia vencida',
  revoked: 'Licencia revocada',
}

export const REQUEST_STATUS_LABELS = {
  pending: 'Pendiente',
  approved: 'Aprobada',
  rejected: 'Rechazada',
} as const

export const HISTORY_ACTION_LABELS: Record<string, string> = {
  activate: 'Licencia activada',
  renew: 'Licencia renovada',
  revoke: 'Licencia revocada',
  networks_updated: 'Redes actualizadas',
  powers_updated: 'Poderes actualizados',
  dashboard_updated: 'Configuración del dashboard actualizada',
  demo_recording_enabled: 'Modo Grabación DEMO activado',
  demo_recording_disabled: 'Modo Grabación DEMO desactivado',
  request_created: 'Solicitud enviada por el cliente',
  request_approved: 'Solicitud aprobada',
  request_rejected: 'Solicitud rechazada',
}

export const HIT_WINDOW_PRESETS: Array<{ minutes: number; label: string }> = [
  { minutes: 60, label: '1 hora' },
  { minutes: 360, label: '6 horas' },
  { minutes: 1440, label: '24 horas' },
  { minutes: 4320, label: '3 días' },
  { minutes: 10080, label: '7 días' },
  { minutes: 43200, label: '30 días' },
]

export function formatWindow(minutes: number) {
  if (minutes % 1440 === 0) {
    const days = minutes / 1440
    return days === 1 ? '24 horas' : `${days} días`
  }
  if (minutes % 60 === 0) {
    const hours = minutes / 60
    return hours === 1 ? '1 hora' : `${hours} horas`
  }
  return `${minutes} min`
}

export function formatPowers(powers: readonly number[]) {
  return powers.length > 0 ? `x1 + ${powers.map((p) => `x${p}`).join(', ')}` : 'x1'
}

/** All admin timestamps use Argentina civil time, independent of the server/browser timezone. */
export const ARGENTINA_TIME_ZONE = 'America/Argentina/Buenos_Aires'

export function argentinaCalendarDate(value: Date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ARGENTINA_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(value)
  const valueOf = (type: string) => parts.find(part => part.type === type)?.value ?? ''
  return valueOf('year') + '-' + valueOf('month') + '-' + valueOf('day')
}

export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  // A date-only value is a calendar date, not a UTC instant.
  const instant = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) ? value + 'T12:00:00-03:00' : value
  const date = new Date(instant)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: ARGENTINA_TIME_ZONE, day: '2-digit', month: 'short', year: 'numeric',
  }).format(date)
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return '—'
  const instant = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) ? value + 'T12:00:00-03:00' : value
  const date = new Date(instant)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: ARGENTINA_TIME_ZONE,
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(date) + ' (ARG)'
}

export function formatUsd(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value)
}

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
