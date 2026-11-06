import Link from 'next/link'
import { ChevronLeft, ChevronRight, ExternalLink, Mail, MessageCircle, Search, X } from 'lucide-react'
import { getControlMetrics, getHistory } from '@/lib/supabase/control-center'
import { getOutreachStatus } from '@/lib/outreach-server'
import { getCommercialActivity } from '@/lib/supabase/commercial-activity'
import { getSalesOpportunities, SALES_PAGE_SIZE } from '@/lib/supabase/sales-leads'
import { buildCustomerWhatsAppLink } from '@/lib/contact'
import { formatDate } from '@/lib/control-center-shared'
import { saveLeadAction, recordLeadContactAction, sendOutreachTestAction } from './actions'

export const metadata = { title: 'BULLION · Oportunidades comerciales' }

const STAGES = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'contactado', label: 'Contactado' },
  { value: 'interesado', label: 'Interesado' },
  { value: 'cerrado', label: 'Cerrado' },
  { value: 'descartado', label: 'Descartado' },
] as const

const STAGE_STYLE: Record<string, string> = {
  nuevo: 'border-sky-400/20 bg-sky-400/10 text-sky-200',
  contactado: 'border-violet-400/20 bg-violet-400/10 text-violet-200',
  interesado: 'border-gold/30 bg-gold/10 text-gold',
  cerrado: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-200',
  descartado: 'border-white/10 bg-white/[0.03] text-muted-foreground',
}

const REQUEST_LABEL: Record<string, string> = {
  pending: 'Pendiente',
  approved: 'Aprobada',
  rejected: 'Rechazada',
}

type Params = {
  page?: string
  q?: string
  stage?: string
  request?: string
  order?: string
  selected?: string
  ok?: string
  error?: string
  testmail?: string
}

function safePage(value?: string) {
  const parsed = Number(value ?? '1')
  return Number.isInteger(parsed) && parsed > 0 && parsed < 100000 ? parsed : 1
}

function localDate(value: string | null) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value + (value.length === 10 ? 'T12:00:00' : '')))
}

function buildQuery(params: Params, changes: Partial<Params>) {
  const next = new URLSearchParams()
  for (const [key, value] of Object.entries({ ...params, ...changes })) {
    if (value && !['ok', 'error'].includes(key)) next.set(key, value)
  }
  return `?${next.toString()}`
}

function stageLabel(stage: string) {
  return STAGES.find(item => item.value === stage)?.label ?? 'Nuevo'
}

function Metric({ label, value, detail }: { label: string; value: number; detail?: string }) {
  return (
    <div className="border-r border-white/[0.07] px-4 py-3 last:border-r-0">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="font-display text-2xl font-bold tabular-nums text-foreground">{value}</span>
        {detail ? <span className="text-[10px] text-muted-foreground">{detail}</span> : null}
      </div>
    </div>
  )
}

export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams
  const page = safePage(params.page)
  const search = (params.q ?? '').trim().slice(0, 120)
  const stageFilter = STAGES.some(item => item.value === params.stage) ? params.stage! : 'all'
  const requestFilter = ['pending', 'approved', 'rejected', 'none'].includes(params.request ?? '') ? params.request! : 'all'
  const order = params.order === 'oldest' || params.order === 'followup' ? params.order : 'newest'

  const [opportunities, controlMetrics] = await Promise.all([
    getSalesOpportunities({ search, stage: stageFilter, request: requestFilter, order, page }),
    getControlMetrics(),
  ])
  const rows = opportunities.rows
  const activity = await getCommercialActivity(rows.map(row => row.user_id))
  const outreach = getOutreachStatus()
  const today = new Date().toISOString().slice(0, 10)

  const selectedRow = params.selected ? rows.find(row => row.user_id === params.selected) : undefined
  const history = selectedRow ? (await getHistory(selectedRow.user_id, 30)).filter(item => item.action === 'lead_contact_logged') : []
  const selectedWhatsApp = selectedRow?.whatsapp_consent && selectedRow.whatsapp_e164
    ? buildCustomerWhatsAppLink(selectedRow.whatsapp_e164, 'Hola, te escribimos de BULLION por tu consulta de licencia. ¿Necesitás ayuda?')
    : null

  const preserved = { q: search || undefined, stage: stageFilter === 'all' ? undefined : stageFilter, request: requestFilter === 'all' ? undefined : requestFilter, order: order === 'newest' ? undefined : order, page: String(page) }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Seguimiento comercial</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-foreground sm:text-4xl">Oportunidades</h1>
          <p className="mt-2 text-sm text-muted-foreground">Gestión de usuarios registrados sin licencia y solicitudes de activación.</p>
        </div>
        <Link href="/admin/requests" className="btn-ghost inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold">
          Ver solicitudes <ExternalLink className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <section aria-label="Resumen del seguimiento comercial" className="mt-5 space-y-4">
        <div className="rounded-xl border border-white/[0.1] bg-white/[0.025] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">Estado de los correos</h2>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${outreach.ready ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-amber-400/30 bg-amber-400/10 text-amber-200'}`}>{outreach.ready ? 'Automatización habilitada' : 'Requiere configuración'}</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {outreach.ready ? 'BULLION revisa diariamente los registros con consentimiento y manda recordatorios solo a quienes cumplen las condiciones.' : 'La automatización está detenida. Podés seguir atendiendo clientes desde este panel.'}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">Revisión programada: todos los días a las 14:00 UTC (11:00 de Argentina). Próxima ejecución: según Vercel Cron.</p>
          {!outreach.ready && outreach.missing.length ? <p className="mt-2 text-xs text-amber-200">Variables faltantes: {outreach.missing.join(', ')}</p> : null}
          {!outreach.sendingEnabled ? <p className="mt-2 text-xs text-amber-200">Envío desactivado: OUTREACH_SENDING_ENABLED.</p> : null}
          {!outreach.alertInbox ? <p className="mt-2 text-xs text-amber-200">Falta correo receptor de alertas comerciales.</p> : null}
        </div>
        {activity.dataError ? <div role="alert" className="rounded-xl border border-amber-400/30 bg-amber-400/[0.06] p-4 text-sm text-amber-200">No se pudieron consultar todas las estadísticas de correos. Los números de actividad no se muestran para evitar datos incorrectos. Revisá la conexión de Supabase.</div> : (
          <>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {[
                { label: 'Usuarios registrados', value: activity.registrations, help: 'Total de cuentas creadas' },
                { label: 'Registros últimos 7 días', value: activity.registered7d, help: 'Cuentas nuevas' },
                { label: 'Recordatorios posibles hoy', value: activity.pendingSending, help: 'Con consentimiento y condiciones cumplidas' },
                { label: 'Recordatorios aceptados', value: activity.remindersAccepted, help: 'Resend aceptó el envío; no confirma entrega' },
              ].map(item => <div key={item.label} className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{item.label}</p>
                <p className="mt-2 font-display text-2xl font-bold tabular-nums">{item.value}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{item.help}</p>
              </div>)}
            </div>
            <div className="grid gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-sm md:grid-cols-3">
              <div><p className="font-semibold text-foreground">Nuevos registros</p><p className="mt-1 text-muted-foreground">{activity.consents} aceptaron recibir comunicaciones ({activity.verifiedConsents} con email confirmado). El correo de verificación lo gestiona Supabase SMTP.</p></div>
              <div><p className="font-semibold text-foreground">Solicitudes de licencia</p><p className="mt-1 text-muted-foreground">{activity.pendingRequests} pendientes de resolver. {activity.unnotifiedRequests} sin alerta de email confirmada: revisalas en Solicitudes.</p></div>
              <div><p className="font-semibold text-foreground">Seguimiento automático</p><p className="mt-1 text-muted-foreground">Primero se comprueba consentimiento, licencia y contactos previos. Último recordatorio aceptado: {activity.lastReminderAt ? formatDate(activity.lastReminderAt) : 'No hay envíos registrados'}.</p></div>
            </div>
          </>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div><h3 className="text-sm font-semibold">Qué revisar ahora</h3><p className="mt-1 text-xs text-muted-foreground">Atendé primero las solicitudes pendientes. El sistema no envía recordatorios comerciales a cuentas que ya tienen una solicitud en curso.</p></div>
          <Link href="/admin/requests" className="btn-gold inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold">Ver solicitudes <ExternalLink className="size-3.5" /></Link>
        </div>
        <details className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <summary className="cursor-pointer text-sm font-semibold text-muted-foreground">Herramientas técnicas y prueba de correo</summary>
          <p className="mt-2 text-xs text-muted-foreground">La prueba solo se envía al Gmail del equipo. No contacta clientes, no es necesaria para el uso diario y no verifica entregas anteriores.</p>
          <form action={sendOutreachTestAction} className="mt-3 flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-gold rounded-lg px-4 py-2 text-xs font-semibold">Enviar correo de prueba</button>
            <span className="text-xs text-muted-foreground">bullionteamoficial@gmail.com</span>
          </form>
        </details>
      </section>

      {params.testmail === 'accepted' ? <p role="status" className="mt-4 rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">Resend aceptó el correo de prueba para bullionteamoficial@gmail.com. Comprobá que haya llegado (incluida la carpeta Spam); la aceptación no confirma por sí sola la entrega.</p> : null}
      {params.testmail === 'failed' ? <p role="alert" className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">Resend no aceptó el envío de prueba. Revisá la configuración y los registros de Vercel/Resend.</p> : null}
      {params.testmail === 'not_configured' ? <p role="alert" className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">Faltan las credenciales necesarias para hacer el envío de prueba.</p> : null}


      {params.ok === 'contacted' ? <p role="status" className="mt-4 rounded-lg border border-gold/30 bg-gold/10 p-3 text-sm">Contacto registrado manualmente.</p> : null}
      {params.ok === 'saved' ? <p role="status" className="mt-4 rounded-lg border border-gold/30 bg-gold/10 p-3 text-sm">Seguimiento guardado correctamente.</p> : null}
      {params.error ? <p role="alert" className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">No se pudo completar la acción. Revisá los datos.</p> : null}

      <section aria-label="Indicadores comerciales" className="mt-6 grid grid-cols-1 overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.025] min-[360px]:grid-cols-2 md:grid-cols-5">
        <Metric label="Sin licencia" value={opportunities.totalFiltered} />
        <Metric label="Nuevas" value={opportunities.metrics.newCount} />
        <Metric label="En seguimiento" value={opportunities.metrics.followingCount} />
        <Metric label="Solicitudes pendientes" value={controlMetrics.pendingRequests} />
        <Metric label="Seguimientos hoy/vencidos" value={opportunities.metrics.dueCount} />
      </section>

      <form className="mt-5 grid gap-2 rounded-xl border border-white/[0.07] bg-black/20 p-3 md:grid-cols-[minmax(220px,1fr)_160px_160px_150px_auto]" role="search">
        <label className="relative min-w-0">
          <span className="sr-only">Buscar por correo</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input name="q" defaultValue={search} placeholder="Buscar por correo…" className="h-10 w-full rounded-lg border border-white/10 bg-surface pl-9 pr-3 text-sm text-foreground outline-none focus:border-gold/50" />
        </label>
        <select name="stage" defaultValue={stageFilter} aria-label="Filtrar por estado comercial" className="h-10 min-w-0 w-full rounded-lg border border-white/10 bg-surface px-3 text-sm text-foreground">
          <option value="all">Todos los estados</option>
          {STAGES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <select name="request" defaultValue={requestFilter} aria-label="Filtrar por solicitud" className="h-10 min-w-0 w-full rounded-lg border border-white/10 bg-surface px-3 text-sm text-foreground">
          <option value="all">Todas las solicitudes</option>
          <option value="pending">Pendientes</option><option value="approved">Aprobadas</option><option value="rejected">Rechazadas</option><option value="none">Sin solicitud</option>
        </select>
        <select name="order" defaultValue={order} aria-label="Ordenar oportunidades" className="h-10 min-w-0 w-full rounded-lg border border-white/10 bg-surface px-3 text-sm text-foreground">
          <option value="newest">Más recientes</option><option value="oldest">Más antiguas</option><option value="followup">Próximo seguimiento</option>
        </select>
        <button className="btn-gold h-10 rounded-lg px-5 text-sm font-semibold">Aplicar</button>
      </form>

      <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.08]">
        <div className="hidden grid-cols-[minmax(220px,1.4fr)_120px_150px_160px_150px_40px] items-center gap-3 border-b border-white/[0.08] bg-white/[0.035] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-foreground lg:grid">
          <span>Usuario</span><span>Estado</span><span>Solicitud</span><span>Último contacto</span><span>Seguimiento</span><span />
        </div>
        {rows.map(row => {
          const stage = row.stage
          const request = row.request_status
          const lastEmail = activity.recentEmailByUser[row.user_id]
          return (
            <Link key={row.user_id} href={buildQuery(preserved, { selected: row.user_id })} className="group grid gap-3 border-b border-white/[0.06] px-4 py-4 transition-colors last:border-b-0 hover:bg-white/[0.035] lg:grid-cols-[minmax(220px,1.4fr)_120px_150px_160px_150px_40px] lg:items-center">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{row.email ?? 'Sin correo'}</p>
                <p className="mt-1 text-xs text-muted-foreground">Registro {formatDate(row.registered_at)}</p>
                {lastEmail ? <p className="mt-1 text-[11px] text-emerald-200">Recordatorio {lastEmail.stage}: aceptado por Resend {formatDate(lastEmail.sentAt)}</p> : null}
                <div className="mt-2 flex flex-wrap gap-1 lg:hidden">
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] ${STAGE_STYLE[stage]}`}>{stageLabel(stage)}</span>
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-muted-foreground">{request ? REQUEST_LABEL[request] : 'Sin solicitud'}</span>
                </div>
              </div>
              <span className={`hidden w-fit rounded-full border px-2.5 py-1 text-[10px] font-semibold lg:inline-flex ${STAGE_STYLE[stage]}`}>{stageLabel(stage)}</span>
              <div className="hidden text-xs text-muted-foreground lg:block">
                <p>{request ? REQUEST_LABEL[request] : 'Sin solicitud'}</p>
                {row.networks.length || row.powers.length ? <p className="mt-1 truncate text-[10px]">{row.networks.join(', ')} {row.powers.map(power => `x${power}`).join(', ')}</p> : null}
              </div>
              <div className="text-xs text-muted-foreground"><span className="lg:hidden">Último contacto: </span>{row.last_contact_at ? formatDate(row.last_contact_at) : 'Sin contacto'}{row.last_contact_channel ? ` · ${row.last_contact_channel}` : ''}</div>
              <div className={`text-xs ${row.follow_up_on && row.follow_up_on <= today ? 'font-semibold text-amber-200' : 'text-muted-foreground'}`}><span className="lg:hidden">Seguimiento: </span>{localDate(row.follow_up_on)}</div>
              <ChevronRight className="hidden size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-gold lg:block" aria-hidden="true" />
            </Link>
          )
        })}
        {rows.length === 0 ? <div className="p-10 text-center"><p className="text-sm font-medium text-foreground">No hay oportunidades para estos filtros.</p><p className="mt-1 text-xs text-muted-foreground">Probá quitar filtros o buscar otro correo.</p></div> : null}
      </div>

      <div className="mt-5 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs leading-relaxed text-muted-foreground sm:text-sm">Página {page} · {SALES_PAGE_SIZE} por página · {opportunities.totalFiltered} resultados</span>
        <div className="flex flex-wrap gap-2">
          {page > 1 ? <Link href={buildQuery(preserved, { page: String(page - 1), selected: undefined })} className="btn-ghost inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs"><ChevronLeft className="size-3.5" />Anterior</Link> : null}
          {opportunities.hasNextPage ? <Link href={buildQuery(preserved, { page: String(page + 1), selected: undefined })} className="btn-ghost inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs">Siguiente<ChevronRight className="size-3.5" /></Link> : null}
        </div>
      </div>

      {selectedRow ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm" role="presentation">
          <Link href={buildQuery(preserved, { selected: undefined })} aria-label="Cerrar detalle" className="absolute inset-0" />
          <aside role="dialog" aria-modal="true" aria-labelledby="opportunity-title" className="relative z-10 h-[100dvh] w-full max-w-xl overflow-y-auto overscroll-contain border-l border-gold/20 bg-[#0b0b0d] pb-[env(safe-area-inset-bottom)] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-white/[0.08] bg-[#0b0b0d]/95 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur sm:px-7 sm:py-5">
              <div className="min-w-0 pr-4"><p className="eyebrow">Detalle comercial</p><h2 id="opportunity-title" className="mt-2 truncate font-display text-xl font-bold text-foreground">{selectedRow.email ?? 'Sin correo'}</h2></div>
              <Link href={buildQuery(preserved, { selected: undefined })} className="rounded-full border border-white/10 p-2 text-muted-foreground hover:text-foreground" aria-label="Cerrar"><X className="size-4" /></Link>
            </div>
            <div className="space-y-6 p-5 sm:p-7">
              <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08]">
                <div className="bg-[#101014] p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Registro</p><p className="mt-1 text-sm text-foreground">{formatDate(selectedRow.registered_at)}</p></div>
                <div className="bg-[#101014] p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Solicitud</p><p className="mt-1 text-sm text-foreground">{selectedRow.request_status ? REQUEST_LABEL[selectedRow.request_status] : 'Sin solicitud'}</p></div>
                <div className="bg-[#101014] p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Networks</p><p className="mt-1 text-sm text-foreground">{selectedRow.networks.join(', ') || '—'}</p></div>
                <div className="bg-[#101014] p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Powers</p><p className="mt-1 text-sm text-foreground">{selectedRow.powers.map(power => `x${power}`).join(', ') || '—'}</p></div>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedWhatsApp ? <a href={selectedWhatsApp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-[#082413]"><MessageCircle className="size-4" />Abrir WhatsApp</a> : null}
                {selectedRow.email ? <a href={`mailto:${selectedRow.email}?subject=${encodeURIComponent('BULLION — Ayuda con tu licencia')}`} className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs"><Mail className="size-4" />Redactar email</a> : null}
                <Link href={`/admin/clients/${selectedRow.user_id}`} className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs">Perfil administrativo<ExternalLink className="size-3.5" /></Link>
                <Link href="/admin/requests" className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs">Consultar solicitudes</Link>
              </div>
              {!selectedWhatsApp ? <p className="text-xs text-muted-foreground">WhatsApp no disponible: el usuario no lo informó o no autorizó el contacto.</p> : null}

              <form action={saveLeadAction} className="space-y-4 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                <input type="hidden" name="user_id" value={selectedRow.user_id} /><input type="hidden" name="page" value={page} /><input type="hidden" name="return_to" value={`/admin/oportunidades${buildQuery(preserved, { selected: selectedRow.user_id })}`} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs text-muted-foreground">Estado comercial<select name="stage" defaultValue={selectedRow.stage} className="mt-1 block h-10 w-full rounded-lg border border-white/10 bg-surface px-3 text-sm text-foreground">{STAGES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
                  <label className="text-xs text-muted-foreground">Próximo seguimiento<input type="date" name="follow_up_on" defaultValue={selectedRow.follow_up_on ?? ''} className="mt-1 block h-10 w-full rounded-lg border border-white/10 bg-surface px-3 text-sm text-foreground" /></label>
                </div>
                <label className="block text-xs text-muted-foreground">Notas internas<textarea name="note" defaultValue={selectedRow.note} maxLength={500} rows={4} className="mt-1 block w-full rounded-lg border border-white/10 bg-surface p-3 text-sm text-foreground" placeholder="Intereses, dudas y próximo paso…" /></label>
                <button className="btn-gold rounded-lg px-5 py-2.5 text-sm font-semibold">Guardar cambios</button>
              </form>

              <section><h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Registrar contacto</h3><p className="mt-1 text-xs text-muted-foreground">Abrir un enlace no registra el contacto. Confirmalo solo después de realizarlo.</p>
                <div className="mt-3 flex flex-wrap gap-2">{(['whatsapp', 'email', 'phone', 'telegram'] as const).map(channel => {
                  if (channel === 'whatsapp' && !selectedWhatsApp) return null
                  return <form action={recordLeadContactAction} key={channel}><input type="hidden" name="user_id" value={selectedRow.user_id} /><input type="hidden" name="page" value={page} /><input type="hidden" name="return_to" value={`/admin/oportunidades${buildQuery(preserved, { selected: selectedRow.user_id })}`} /><input type="hidden" name="channel" value={channel} /><button className="rounded-full border border-white/15 px-3 py-2 text-xs capitalize text-muted-foreground hover:border-gold/30 hover:text-foreground">Registrar {channel}</button></form>
                })}</div>
              </section>

              <section><h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Historial de contactos</h3><div className="mt-3 divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {history.map((item, index) => <div key={`${item.occurred_at}-${index}`} className="flex flex-col gap-1 py-3 text-xs min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between min-[380px]:gap-4"><span className="capitalize text-foreground">{String(item.details.channel ?? 'Contacto')}</span><span className="text-muted-foreground">{formatDate(item.occurred_at)} · {item.actor_email ?? 'Admin'}</span></div>)}
                {history.length === 0 ? <p className="py-5 text-xs text-muted-foreground">Todavía no hay contactos registrados.</p> : null}
              </div></section>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  )
}
