import Link from 'next/link'
import { emailPendingRequestAction } from './email-actions'
import { Notice, RequestBadge, AccessBadge } from '@/components/admin/feedback'
import { ReviewForm } from '@/components/admin/review-form'
import { formatDateTime, formatPowers } from '@/lib/control-center-shared'
import { getRequests, REQUESTS_PAGE_SIZE } from '@/lib/supabase/control-center'
import { getRequestEmailStatuses } from '@/lib/supabase/request-email-status'

const FILTERS = [
  { value: 'pending', label: 'Pendientes' },
  { value: 'approved', label: 'Aprobadas' },
  { value: 'rejected', label: 'Rechazadas' },
  { value: 'welcome', label: 'Welcome por validar' },
  { value: 'quoted', label: 'Precio a consultar' },
  { value: 'all', label: 'Todas' },
]

const WELCOME_LABEL: Record<string, string> = { pending: 'por validar', approved: 'aprobado', denied: 'denegado', none: 'no solicitado' }

export const metadata = { title: 'BULLION · Solicitudes' }

export default async function RequestsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const requested = typeof params.status === 'string' ? params.status : 'pending'
  const status = FILTERS.some((f) => f.value === requested) ? requested : 'pending'
  const requestedPage = Number(typeof params.page === 'string' ? params.page : '1')
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const { rows, total, hasNextPage } = await getRequests(status, page)
  const tracking = await getRequestEmailStatuses(rows.map(request => request.id))

  return (
    <>
      <p className="eyebrow">Altas de clientes</p>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Solicitudes de acceso</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Aprobar una solicitud no activa la licencia por sí solo: puedes aprobarla, asignar lo solicitado y activar la licencia en un único paso, o hacerlo después desde la ficha del cliente.
      </p>

      {typeof params.email === 'string' ? (
        <p role="status" className={`mb-4 rounded-xl border p-4 text-sm ${params.email === 'sent' ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200' : 'border-amber-400/30 bg-amber-400/10 text-amber-200'}`}>
          {params.email === 'sent' ? 'Correo comercial aceptado por Resend. Verificá la respuesta del cliente en Gmail.' :
            params.email === 'duplicate' ? 'Ya se envió un correo manual para esta solicitud. No se duplicó.' :
            params.email === 'skipped' ? 'No se envió: la solicitud ya no está pendiente, está pagada o el correo no está verificado.' :
            'No se pudo enviar el correo. Revisá la configuración y los registros.'}
        </p>
      ) : null}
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
                {request.welcome_requested ? (
                  <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-gold">
                    Welcome · {WELCOME_LABEL[request.welcome_status] ?? request.welcome_status}
                  </span>
                ) : null}
                {request.price_pending ? (
                  <span className="rounded-full border border-white/20 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                    Precio a consultar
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
              <div>
                <dt className="eyebrow">Precio al solicitar</dt>
                <dd className="mt-1 text-foreground">
                  {request.initial_price_usd !== null && !request.price_pending
                    ? `USD ${request.initial_price_usd} el primer mes · USD ${request.renewal_price_usd ?? '—'} renovación`
                    : 'A consultar'}
                  <span className="ml-2 text-xs text-muted-foreground">{request.license_type === 'multi_chain' ? 'Multi-Chain' : 'Network'}</span>
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Contacto preferido</dt>
                <dd className="mt-1 break-all text-foreground">
                  {request.contact_channel === 'email' ? 'Email' : request.contact_channel ?? (request.email ? 'Email (registro anterior)' : '—')}
                  {request.telegram_handle ? ` · ${request.telegram_handle}` : ''}
                  {request.whatsapp_e164 ? ` · ${request.whatsapp_e164}` : ''}
                  {(request.contact_channel === 'email' || !request.contact_channel) && request.email ? ` · ${request.email}` : request.contact_valid ? '' : ' · sin dato válido'}
                </dd>
              </div>
              {request.utm_source || request.utm_campaign ? (
                <div>
                  <dt className="eyebrow">Origen</dt>
                  <dd className="mt-1 text-muted-foreground">
                    {[request.utm_source, request.utm_medium, request.utm_campaign, request.utm_content].filter(Boolean).join(' / ')}
                  </dd>
                </div>
              ) : null}
              {request.payment_status ? (
                <div>
                  <dt className="eyebrow">Pago</dt>
                  <dd className="mt-1 text-foreground">
                    {request.payment_status}
                    {request.authorized_initial_usd !== null ? ` · USD ${request.authorized_initial_usd}` : ''}
                    {request.payment_confirmed_at ? ` · ${formatDateTime(request.payment_confirmed_at)}` : ''}
                  </dd>
                </div>
              ) : null}
              {request.notification_status === 'failed' || request.notification_status === 'skipped' ? (
                <div className="sm:col-span-2 text-xs text-amber-300">
                  La alerta al equipo no se envió ({request.notification_status}). Revisa esta solicitud manualmente.
                </div>
              ) : null}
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

            {request.status === 'pending' ? (() => {
              const trackingInfo = tracking.byRequest[request.id]
              const sent = trackingInfo?.accepted ?? []
              const latestSent = sent[0]
              const stages = [
                { key: 'initial', label: 'Correo inicial' },
                { key: 'manual', label: 'Contacto comercial' },
                { key: '24h', label: 'Recordatorio 24 h' },
                { key: '72h', label: 'Recordatorio 72 h' },
              ] as const
              return (
                <div className="mb-4 rounded-xl border border-gold/20 bg-gold/[0.04] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">Seguimiento por email</p>
                      {tracking.error ? (
                        <p role="alert" className="mt-1 text-xs text-amber-200">No se pudo comprobar el historial de envíos. El botón está deshabilitado para evitar duplicados.</p>
                      ) : latestSent ? (
                        <p className="mt-1 text-xs text-emerald-200">Correo enviado · {formatDateTime(latestSent.sentAt)} · Aceptado por Resend</p>
                      ) : trackingInfo?.pending ? (
                        <p className="mt-1 text-xs text-amber-200">Envío en proceso o sin confirmar. Revisá los registros antes de reintentar.</p>
                      ) : (
                        <p className="mt-1 text-xs text-muted-foreground">Aún no enviamos instrucciones. El cliente puede responder al correo para continuar la compra.</p>
                      )}
                    </div>
                    {!tracking.error && !latestSent && !trackingInfo?.pending ? (
                      <form action={emailPendingRequestAction}>
                        <input type="hidden" name="request_id" value={request.id} />
                        <button type="submit" className="btn-gold rounded-lg px-4 py-2.5 text-xs font-semibold">Enviar instrucciones por email</button>
                      </form>
                    ) : latestSent ? <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200">Correo enviado</span> : null}
                  </div>
                  {sent.length ? (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                      {stages.filter(st => sent.some(mail => mail.stage === st.key)).map(st => {
                        const mail = sent.find(item => item.stage === st.key)!
                        return <span key={st.key} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-muted-foreground">{st.label}: {formatDateTime(mail.sentAt)}</span>
                      })}
                    </div>
                  ) : null}
                  {latestSent ? <p className="mt-2 text-[11px] text-muted-foreground">El estado confirma la aceptación de Resend, no la lectura ni la respuesta del cliente. La solicitud sigue pendiente hasta confirmar el pago.</p> : null}
                </div>
              )
            })() : null}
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
