import { reviewRequestAction } from '@/app/admin/actions'
import { SubmitButton } from '@/components/admin/submit-button'
import { fieldClass } from '@/components/admin/feedback'
import { formatPowers } from '@/lib/control-center-shared'
import type { AccessRequest } from '@/lib/supabase/control-center'

export function ReviewForm({ request, returnTo }: { request: AccessRequest; returnTo: 'client' | 'list' }) {
  const id = `review-${request.id}`
  return (
    <form action={reviewRequestAction} className="mt-4 space-y-4 rounded-xl border border-line bg-white/[0.02] p-4">
      <input type="hidden" name="requestId" value={request.id} />
      <input type="hidden" name="userId" value={request.user_id} />
      <input type="hidden" name="returnTo" value={returnTo} />

      <div>
        <label htmlFor={`${id}-note`} className="eyebrow">
          Nota para el cliente (opcional)
        </label>
        <textarea id={`${id}-note`} name="note" maxLength={500} rows={2} className={`${fieldClass} mt-2`} placeholder="Ej.: pago confirmado por Telegram" />
      </div>

      <fieldset className="space-y-2 text-sm text-muted-foreground">
        <legend className="eyebrow mb-2">Al aprobar (una sola operación)</legend>
        <label className="flex items-start gap-2 text-foreground">
          <input type="checkbox" name="paymentConfirmed" className="mt-1 accent-gold" />
          <span>Confirmo manualmente que el pago fue recibido (obligatorio para asignar y activar)</span>
        </label>
        <label className="flex items-start gap-2">
          <input type="checkbox" name="applyRequested" defaultChecked className="mt-1 accent-gold" />
          <span>
            Asignar las redes y poderes solicitados ({request.requested_networks.join(', ') || 'sin redes'} · {formatPowers(request.requested_powers)})
          </span>
        </label>
        <label className="flex items-start gap-2">
          <input type="checkbox" name="activate" defaultChecked className="mt-1 accent-gold" />
          <span>Activar la licencia por</span>
        </label>
        <div className="flex items-center gap-2 pl-6">
          <label htmlFor={`${id}-days`} className="sr-only">
            Duración de la licencia en días
          </label>
          <input id={`${id}-days`} type="number" name="days" min={1} max={3650} defaultValue={30} className={`${fieldClass} w-24`} />
          <span>días</span>
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <SubmitButton name="decision" value="approve" pendingLabel="Procesando…">
          Aprobar solicitud
        </SubmitButton>
        <SubmitButton name="decision" value="reject" tone="danger" pendingLabel="Procesando…">
          Rechazar
        </SubmitButton>
      </div>
    </form>
  )
}
