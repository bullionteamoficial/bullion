import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import {
  activateLicenseAction,
  renewLicenseAction,
  revokeLicenseAction,
  saveDashboardAction,
  saveNetworksAction,
  savePowersAction,
  setDemoRecordingModeAction,
} from '@/app/admin/actions'
import { DemoRecordingBalanceForm } from '@/components/admin/demo-recording-balance-form'
import { AccessBadge, Notice, RequestBadge, fieldClass } from '@/components/admin/feedback'
import { HistoryList } from '@/components/admin/history-list'
import { ReviewForm } from '@/components/admin/review-form'
import { ConfirmSubmit, SubmitButton } from '@/components/admin/submit-button'
import {
  HIT_WINDOW_PRESETS,
  NETWORK_OPTIONS,
  POWER_OPTIONS,
  UUID_PATTERN,
  formatDate,
  formatDateTime,
  formatPowers,
  formatWindow,
} from '@/lib/control-center-shared'
import {
  getClientDetail,
  getClientLicenses,
  getClientRequests,
  getDemoRecordingInitialValue,
  getDemoRecordingMode,
  getHistory,
} from '@/lib/supabase/control-center'

export const metadata = { title: 'BULLION · Ficha de cliente' }

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="card-premium rounded-2xl p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      {hint ? <p className="mt-1 text-sm text-muted-foreground">{hint}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  )
}

export default async function ClientPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { id } = await params
  if (!UUID_PATTERN.test(id)) notFound()
  const query = await searchParams

  const client = await getClientDetail(id)
  if (!client) notFound()
  const [licenses, requests, history, demoRecordingMode, demoRecordingInitialValue] = await Promise.all([
    getClientLicenses(id),
    getClientRequests(id),
    getHistory(id, 30),
    getDemoRecordingMode(id),
    getDemoRecordingInitialValue(id),
  ])

  const target = licenses.find((l) => l.status === 'active') ?? licenses.find((l) => l.status === 'expired') ?? null
  const pendingRequest = requests.find((r) => r.status === 'pending') ?? null
  const windowPresets = HIT_WINDOW_PRESETS.some((p) => p.minutes === client.hit_window_minutes)
    ? HIT_WINDOW_PRESETS
    : [...HIT_WINDOW_PRESETS, { minutes: client.hit_window_minutes, label: formatWindow(client.hit_window_minutes) }]

  return (
    <>
      <Link href="/admin/clients" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden="true" className="size-4" /> Volver a clientes
      </Link>

      <header className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="eyebrow">Ficha de cliente</p>
          <h1 className="mt-2 break-all font-display text-2xl font-bold text-foreground sm:text-3xl">{client.email ?? 'Sin correo'}</h1>
          <p className="mt-2 text-xs text-muted-foreground">
            Registro {formatDate(client.registered_at)} · Último acceso {formatDateTime(client.last_sign_in_at)}
          </p>
          <p className="mt-1 break-all font-mono text-xs text-muted-foreground/80">{client.user_id}</p>
        </div>
        <AccessBadge state={client.access_state} />
      </header>

      <div className="mt-6">
        <Notice ok={typeof query.ok === 'string' ? query.ok : undefined} error={typeof query.error === 'string' ? query.error : undefined} />
      </div>

      {pendingRequest ? (
        <section className="mb-6 rounded-2xl border border-amber-300/40 bg-amber-300/5 p-5 sm:p-6" aria-labelledby="pending-request-title">
          <h2 id="pending-request-title" className="font-display text-lg font-semibold text-amber-100">
            Solicitud pendiente de revisión
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {pendingRequest.requested_networks.join(' · ') || 'Sin redes'} · {formatPowers(pendingRequest.requested_powers)} · enviada el {formatDateTime(pendingRequest.created_at)}
          </p>
          {pendingRequest.message ? <p className="mt-2 whitespace-pre-wrap text-sm text-foreground">{pendingRequest.message}</p> : null}
          <ReviewForm request={pendingRequest} returnTo="client" />
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Licencia" hint="Controla el acceso al dashboard. Las acciones se registran en el historial.">
          {target ? (
            <dl className="mb-5 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="eyebrow">Estado</dt>
                <dd className="mt-1 text-foreground">{target.status === 'active' ? 'Activa' : 'Vencida'}</dd>
              </div>
              <div>
                <dt className="eyebrow">Vence</dt>
                <dd className="mt-1 text-foreground">{formatDate(target.expires_at)}</dd>
              </div>
            </dl>
          ) : (
            <p className="mb-5 text-sm text-muted-foreground">Este cliente no tiene una licencia vigente.</p>
          )}

          {target ? (
            <div className="space-y-4">
              <form action={renewLicenseAction} className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="userId" value={client.user_id} />
                <input type="hidden" name="licenseId" value={target.id} />
                <div>
                  <label htmlFor="renew-days" className="eyebrow">
                    Extender (días)
                  </label>
                  <input id="renew-days" name="days" type="number" min={1} max={3650} defaultValue={30} className={`${fieldClass} mt-2 w-28`} />
                </div>
                <SubmitButton pendingLabel="Renovando…">Renovar licencia</SubmitButton>
              </form>
              {target.status === 'active' ? (
                <form action={revokeLicenseAction}>
                  <input type="hidden" name="userId" value={client.user_id} />
                  <input type="hidden" name="licenseId" value={target.id} />
                  <ConfirmSubmit prompt="El cliente perderá el acceso de inmediato. ¿Revocar la licencia?" confirmLabel="Sí, revocar">
                    Revocar licencia
                  </ConfirmSubmit>
                </form>
              ) : null}
            </div>
          ) : (
            <form action={activateLicenseAction} className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="userId" value={client.user_id} />
              <div>
                <label htmlFor="activate-days" className="eyebrow">
                  Duración (días)
                </label>
                <input id="activate-days" name="days" type="number" min={1} max={3650} defaultValue={30} className={`${fieldClass} mt-2 w-28`} />
              </div>
              <SubmitButton pendingLabel="Activando…">Activar licencia</SubmitButton>
            </form>
          )}
        </Section>

        <Section title="Redes habilitadas" hint="Redes en las que el cliente puede operar en su dashboard.">
          <form action={saveNetworksAction} className="space-y-4">
            <input type="hidden" name="userId" value={client.user_id} />
            <fieldset className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <legend className="sr-only">Redes</legend>
              {NETWORK_OPTIONS.map((network) => (
                <label key={network} className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 px-3 py-2.5 text-sm has-[:checked]:border-gold/60 has-[:checked]:bg-gold/10">
                  <input type="checkbox" name="networks" value={network} defaultChecked={client.networks.includes(network)} className="accent-gold" />
                  {network}
                </label>
              ))}
            </fieldset>
            <SubmitButton>Guardar redes</SubmitButton>
          </form>
        </Section>

        <Section title="Poder de cálculo" hint="x1 siempre está incluido. Los multiplicadores extra pueden tener vigencia.">
          <form action={savePowersAction} className="space-y-4">
            <input type="hidden" name="userId" value={client.user_id} />
            <fieldset className="flex flex-wrap gap-3">
              <legend className="sr-only">Poderes</legend>
              <label className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm text-muted-foreground">
                <input type="checkbox" checked disabled readOnly className="accent-gold" /> x1 (base)
              </label>
              {POWER_OPTIONS.map((power) => (
                <label key={power} className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 px-3 py-2.5 text-sm has-[:checked]:border-gold/60 has-[:checked]:bg-gold/10">
                  <input type="checkbox" name="powers" value={power} defaultChecked={client.powers.includes(power)} className="accent-gold" />x{power}
                </label>
              ))}
            </fieldset>
            <div>
              <label htmlFor="powers-expires" className="eyebrow">
                Vigencia de los extras (opcional)
              </label>
              <input id="powers-expires" name="expiresOn" type="date" defaultValue={client.powers_expires_at?.slice(0, 10) ?? ''} className={`${fieldClass} mt-2 w-full sm:w-48`} />
              <p className="mt-1 text-xs text-muted-foreground">Vacío = sin vencimiento. Al vencer, el cliente vuelve a x1 automáticamente.</p>
            </div>
            <SubmitButton>Guardar poderes</SubmitButton>
          </form>
        </Section>

        <Section title="Dashboard del cliente" hint="Objetivo y funciones visibles.">
          <form action={saveDashboardAction} className="space-y-4">
            <input type="hidden" name="userId" value={client.user_id} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="hit-target" className="eyebrow">
                  Objetivo (USD)
                </label>
                <input id="hit-target" name="hitTarget" type="number" min={1} step="0.01" defaultValue={client.hit_target_usd} className={`${fieldClass} mt-2`} />
              </div>
              <div>
                <label htmlFor="hit-window" className="eyebrow">
                  En un plazo de
                </label>
                <select id="hit-window" name="hitWindow" defaultValue={client.hit_window_minutes} className={`${fieldClass} mt-2`}>
                  {windowPresets.map((p) => (
                    <option key={p.minutes} value={p.minutes}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="withdrawalsEnabled" defaultChecked={client.withdrawals_enabled} className="accent-gold" /> Retiros habilitados
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="showHistory" defaultChecked={client.show_history} className="accent-gold" /> Mostrar historial de eventos
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="allowExport" defaultChecked={client.allow_export} className="accent-gold" /> Permitir exportar datos
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="showTerminal" defaultChecked={client.show_terminal} className="accent-gold" /> Mostrar terminal
              </label>
            </div>
            <div>
              <label htmlFor="withdrawals-note" className="eyebrow">
                Nota sobre retiros (visible al cliente)
              </label>
              <input id="withdrawals-note" name="withdrawalsNote" maxLength={300} defaultValue={client.withdrawals_note ?? ''} className={`${fieldClass} mt-2`} placeholder="Ej.: retiros disponibles tras verificación" />
            </div>
            <SubmitButton>Guardar configuración</SubmitButton>
          </form>
        </Section>

        <Section
          title="Modo Grabación DEMO"
          hint="Para grabar videos de demostración. Solo cambia el ritmo y el importe de los HITS del dashboard de este cliente; no modifica licencia, redes, poderes, objetivo ni retiros."
        >
          <form action={setDemoRecordingModeAction} className="space-y-4">
            <input type="hidden" name="userId" value={client.user_id} />
            <input type="hidden" name="enabled" value={demoRecordingMode ? 'false' : 'true'} />
            <p className="text-sm text-foreground">
              Estado actual:{' '}
              <strong className={demoRecordingMode ? 'text-gold' : 'text-muted-foreground'}>
                {demoRecordingMode ? 'Activado' : 'Desactivado'}
              </strong>
            </p>
            <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
              <li>HITS irregulares, aprox. entre 35 s y 85 s, independientes de la potencia.</li>
              <li>Importe de cada HIT entre USD 200 y USD 1.000.</li>
              <li>El estado local del cliente queda aislado del modo normal.</li>
            </ul>
            <SubmitButton pendingLabel="Guardando…">
              {demoRecordingMode ? 'Desactivar Modo Grabación DEMO' : 'Activar Modo Grabación DEMO'}
            </SubmitButton>
          </form>
          {demoRecordingMode ? (
            <DemoRecordingBalanceForm
              userId={client.user_id}
              initialValue={demoRecordingInitialValue}
            />
          ) : null}
        </Section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Section title="Solicitudes">
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground">El cliente aún no ha enviado solicitudes.</p>
          ) : (
            <ul className="divide-y divide-line">
              {requests.map((r) => (
                <li key={r.id} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-foreground">{r.requested_networks.join(' · ')}</p>
                    <RequestBadge status={r.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatPowers(r.requested_powers)} · {formatDateTime(r.created_at)}
                    {r.admin_note ? ` · Nota: ${r.admin_note}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Historial del cliente">
          <HistoryList items={history} />
        </Section>
      </div>
    </>
  )
}
