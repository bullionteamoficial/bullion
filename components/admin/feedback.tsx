import { ACCESS_STATE_LABELS, REQUEST_STATUS_LABELS, type AccessState } from '@/lib/control-center-shared'

const OK_MESSAGES: Record<string, string> = {
  license_activated: 'Licencia activada correctamente.',
  license_renewed: 'Licencia renovada correctamente.',
  license_revoked: 'Licencia revocada. El cliente pierde el acceso al dashboard de inmediato.',
  networks_saved: 'Redes guardadas.',
  powers_saved: 'Poderes guardados.',
  dashboard_saved: 'Configuración del dashboard guardada.',
  demo_recording_enabled: 'Modo Grabación DEMO activado para este cliente.',
  demo_recording_disabled: 'Modo Grabación DEMO desactivado para este cliente.',
  request_approved: 'Solicitud aprobada.',
  request_rejected: 'Solicitud rechazada.',
  welcome_approved: 'Welcome aprobado: el primer mes se podrá confirmar en USD 49.',
  welcome_denied: 'Welcome denegado: se cobrará la tarifa estándar.',
}

const ERROR_MESSAGES: Record<string, string> = {
  forbidden: 'No tienes permisos de administrador para esta acción.',
  conflict: 'El cliente ya tiene una licencia activa. Usa renovar en lugar de activar.',
  missing: 'No se encontró el registro. Puede que ya haya cambiado; recarga la página.',
  reviewed: 'Esta solicitud ya fue revisada por otro administrador.',
  past_date: 'La fecha de vigencia debe estar en el futuro.',
  payment_unconfirmed: 'Confirma manualmente que el pago fue recibido antes de asignar redes y poderes o activar la licencia.',
  price_mismatch: 'El importe no coincide con el precio autorizado para esta solicitud. Déjalo vacío para usar el precio calculado.',
  amount_required: 'Esta solicitud incluye un precio a consultar: ingresa el importe acordado y confirmado.',
  invalid: 'Los datos enviados no son válidos. Revisa los campos e inténtalo de nuevo.',
  unknown: 'No se pudo completar la acción. No se guardó ningún cambio; inténtalo de nuevo.',
}

export function Notice({ ok, error }: { ok?: string; error?: string }) {
  const message = error ? (ERROR_MESSAGES[error] ?? ERROR_MESSAGES.unknown) : ok ? OK_MESSAGES[ok] : null
  if (!message) return null
  const isError = Boolean(error)
  return (
    <p
      role={isError ? 'alert' : 'status'}
      className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
        isError ? 'border-red-400/40 bg-red-400/10 text-red-200' : 'border-gold/40 bg-gold/10 text-gold'
      }`}
    >
      {message}
    </p>
  )
}

const TONE: Record<AccessState, string> = {
  active: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  pending: 'border-amber-300/40 bg-amber-300/10 text-amber-200',
  approved: 'border-sky-300/30 bg-sky-300/10 text-sky-200',
  none: 'border-white/15 bg-white/5 text-muted-foreground',
  rejected: 'border-red-400/30 bg-red-400/10 text-red-300',
  expired: 'border-red-400/30 bg-red-400/10 text-red-300',
  revoked: 'border-red-400/30 bg-red-400/10 text-red-300',
}

export function AccessBadge({ state }: { state: AccessState }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium before:size-1.5 before:rounded-full before:bg-current ${TONE[state] ?? TONE.none}`}>
      {ACCESS_STATE_LABELS[state] ?? state}
    </span>
  )
}

export function RequestBadge({ status }: { status: keyof typeof REQUEST_STATUS_LABELS }) {
  const tone: Record<string, string> = {
    pending: 'border-amber-300/40 bg-amber-300/10 text-amber-200',
    approved: 'border-gold/40 bg-gold/10 text-gold',
    rejected: 'border-red-400/30 bg-red-400/10 text-red-300',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium before:size-1.5 before:rounded-full before:bg-current ${tone[status]}`}>
      {REQUEST_STATUS_LABELS[status]}
    </span>
  )
}

export const fieldClass =
  'min-w-0 w-full rounded-xl border border-white/12 bg-white/[0.03] px-4 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 hover:border-white/25 focus:border-gold/60 focus:ring-2 focus:ring-gold/20'
