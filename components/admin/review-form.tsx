import { reviewRequestAction, setWelcomeEligibilityAction } from '@/app/admin/actions'
import { SubmitButton } from '@/components/admin/submit-button'
import { fieldClass } from '@/components/admin/feedback'
import { formatPowers } from '@/lib/control-center-shared'
import { authorizedFirstMonth } from '@/lib/commercial'
import type { AccessRequest, CommercialFields } from '@/lib/supabase/control-center'

type ReviewableRequest = AccessRequest & Partial<Pick<CommercialFields, 'welcome_requested' | 'welcome_status' | 'previous_welcome'>>

export function ReviewForm({ request, returnTo }: { request: ReviewableRequest; returnTo: 'client' | 'list' }) {
  const id = `review-${request.id}`
  const welcomePending = request.welcome_requested === true && request.welcome_status === 'pending'
  const authorized = authorizedFirstMonth(request.requested_networks, request.requested_powers, request.welcome_status === 'approved')
  const expected = authorized.kind === 'fixed' ? `USD ${authorized.amount}` : null
  return (
    <>
    {welcomePending ? (
      <form action={setWelcomeEligibilityAction} className="mt-4 space-y-3 rounded-xl border border-gold/30 bg-gold/[0.04] p-4">
        <input type="hidden" name="requestId" value={request.id} />
        <input type="hidden" name="userId" value={request.user_id} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <p className="text-sm text-foreground">
          Welcome solicitado: USD 49 el primer mes, sólo una vez por cliente y para una única Network.
          {request.previous_welcome ? ' Este cliente ya usó Welcome antes.' : ''}
        </p>
        <div className="flex flex-wrap gap-3">
          <SubmitButton name="welcomeDecision" value="approve" pendingLabel="Guardando…">
            Aprobar Welcome
          </SubmitButton>
          <SubmitButton name="welcomeDecision" value="deny" tone="danger" pendingLabel="Guardando…">
            Denegar Welcome
          </SubmitButton>
        </div>
      </form>
    ) : null}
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
        <div className="pl-6">
          <label htmlFor={`${id}-amount`} className="text-xs text-muted-foreground">
            {expected ? `Importe confirmado (USD). Vacío = ${expected}` : 'Importe confirmado en USD (obligatorio: precio a consultar)'}
          </label>
          <input
            id={`${id}-amount`}
            type="text"
            inputMode="decimal"
            name="paymentAmount"
            required={!expected}
            placeholder={expected ?? 'Ej.: 150'}
            className={`${fieldClass} mt-1 w-40`}
          />
        </div>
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
    </>
  )
}
