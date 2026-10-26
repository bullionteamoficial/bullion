import Link from 'next/link'
import { getAdminOverview, ADMIN_PAGE_SIZE } from '@/lib/supabase/admin-overview'
import { getClientSummaries } from '@/lib/supabase/control-center'
import { getSalesLeads } from '@/lib/supabase/sales-leads'
import { getLeadContacts } from '@/lib/supabase/lead-contacts'
import { buildCustomerWhatsAppLink } from '@/lib/contact'
import { formatDate } from '@/lib/control-center-shared'
import { saveLeadAction, recordLeadContactAction } from './actions'

export const metadata = { title: 'BULLION · Oportunidades comerciales' }

const STAGES = [
  { value: 'nuevo', label: 'Nuevo registro' },
  { value: 'contactado', label: 'Contactado' },
  { value: 'interesado', label: 'Interesado' },
  { value: 'cerrado', label: 'Cerrado' },
  { value: 'descartado', label: 'Descartado' },
]

export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<{ page?: string, ok?: string, error?: string }> }) {
  const params = await searchParams
  const parsed = Number(params.page ?? '1')
  const page = Number.isInteger(parsed) && parsed > 0 && parsed < 100000 ? parsed : 1
  const overview = await getAdminOverview('', 'none', page)
  const ids = overview.rows.map(row => row.user_id)
  const [summaries, sales, contacts] = await Promise.all([getClientSummaries(ids), getSalesLeads(ids), getLeadContacts(ids)])

  return (
    <>
      <p className="eyebrow">Seguimiento comercial</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">Oportunidades</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Usuarios registrados sin licencia. Registrá su estado comercial, próximo contacto y notas internas.
        Ningún mensaje se envía automáticamente desde esta pantalla.
      </p>
      {params.ok === 'contacted' ? <p role="status" className="mt-4 rounded-lg border border-gold/30 bg-gold/10 p-3 text-sm">Contacto registrado manualmente. Verificá que el mensaje haya sido enviado antes de marcarlo.</p> : null}
      {params.ok === 'saved' ? <p role="status" className="mt-4 rounded-lg border border-gold/30 bg-gold/10 p-3 text-sm">Seguimiento guardado correctamente.</p> : null}
      {params.error ? <p role="alert" className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">No se pudo guardar el seguimiento. Revisá los datos y la migración.</p> : null}
      {!contacts.available ? <p role="status" className="mt-4 rounded-lg border border-amber-400/30 p-3 text-sm text-amber-200">Los contactos por WhatsApp estarán disponibles después de aplicar la migración.</p> : null}
      {!sales.available ? <p role="status" className="mt-4 rounded-lg border border-amber-400/30 p-3 text-sm text-amber-200">Los estados comerciales estarán disponibles después de aplicar la migración de base de datos.</p> : null}
      <div className="mt-7 rounded-2xl border border-gold/30 bg-gold/[0.05] p-5">
        <p className="eyebrow">Cuentas sin licencia</p>
        <p className="mt-2 font-display text-3xl font-bold text-foreground">{overview.totalFiltered}</p>
      </div>
      <div className="mt-6 space-y-4">
        {overview.rows.map(row => {
          const summary = summaries.get(row.user_id)
          const lead = sales.rows.get(row.user_id)
          const contact = contacts.rows.get(row.user_id)
          const canWhatsapp = Boolean(contact?.whatsapp_consent && contact.whatsapp_e164)
          const whatsappHref = canWhatsapp && contact?.whatsapp_e164
            ? buildCustomerWhatsAppLink(contact.whatsapp_e164, 'Hola, te escribimos de BULLION por tu consulta de licencia. ¿Necesitás ayuda?')
            : null
          const requestLabel = summary?.request_status === 'pending' ? 'Solicitud pendiente'
            : summary?.request_status === 'approved' ? 'Solicitud aprobada'
            : summary?.request_status === 'rejected' ? 'Solicitud rechazada'
            : 'Sin solicitud'
          return (
            <article key={row.user_id} className="card-premium rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="break-all font-semibold text-foreground">{row.email ?? 'Sin correo'}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Registro: {formatDate(row.registered_at)} · {requestLabel}</p>
                  {lead?.last_contact_at ? <p className="mt-1 text-xs text-muted-foreground">Último contacto: {formatDate(lead.last_contact_at)}{contact?.last_contact_channel ? ' · Canal: ' + contact.last_contact_channel : ''}</p> : null}
                  <p className="mt-1 text-xs text-muted-foreground">WhatsApp: {canWhatsapp ? contact?.whatsapp_e164 : 'No autorizado / no informado'}</p>
                </div>
                <div className="flex gap-2">
                  {whatsappHref ? <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-[#082413] hover:bg-[#4BE588]">Abrir WhatsApp</a> : null}
                  {row.email ? <a href={'mailto:' + row.email + '?subject=' + encodeURIComponent('BULLION — Ayuda con tu licencia')} className="btn-ghost rounded-full px-4 py-2 text-xs">Escribir correo</a> : null}
                  <Link href={'/admin/clients/' + row.user_id} className="btn-ghost rounded-full px-4 py-2 text-xs">Ver cliente</Link>
                </div>
              </div>
              {whatsappHref ? <form action={recordLeadContactAction} className="mt-3 flex flex-wrap items-center gap-2">
                <input type="hidden" name="user_id" value={row.user_id} />
                <input type="hidden" name="page" value={page} />
                <input type="hidden" name="channel" value="whatsapp" />
                <button type="submit" className="rounded-full border border-white/20 px-4 py-2 text-xs text-muted-foreground hover:text-foreground">Registrar contacto por WhatsApp (solo si ya lo enviaste)</button>
              </form> : null}
              <form action={saveLeadAction} className="mt-4 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-[1fr_1fr_auto]">
                <input type="hidden" name="user_id" value={row.user_id} />
                <input type="hidden" name="page" value={page} />
                <label className="text-xs text-muted-foreground">Etapa comercial
                  <select name="stage" defaultValue={lead?.stage ?? 'nuevo'} disabled={!sales.available}
                    className="mt-1 block w-full rounded-lg border border-white/20 bg-surface p-2.5 text-sm text-foreground">
                    {STAGES.map(stage => <option key={stage.value} value={stage.value}>{stage.label}</option>)}
                  </select>
                </label>
                <label className="text-xs text-muted-foreground">Próximo seguimiento
                  <input type="date" name="follow_up_on" defaultValue={lead?.follow_up_on ?? ''} disabled={!sales.available}
                    className="mt-1 block w-full rounded-lg border border-white/20 bg-surface p-2.5 text-sm text-foreground" />
                </label>
                <button type="submit" disabled={!sales.available} className="btn-gold mt-auto rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-50">Guardar</button>
                <label className="text-xs text-muted-foreground sm:col-span-3">Notas internas
                  <textarea name="note" defaultValue={lead?.note ?? ''} maxLength={500} disabled={!sales.available}
                    rows={2} className="mt-1 block w-full rounded-lg border border-white/20 bg-surface p-3 text-sm text-foreground" placeholder="Intereses, dudas, próximo paso..." />
                </label>
              </form>
            </article>
          )
        })}
        {overview.rows.length === 0 ? <p className="rounded-xl border border-white/10 p-8 text-center text-sm text-muted-foreground">No hay registros sin licencia en esta página.</p> : null}
      </div>
      <div className="mt-6 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Página {page} · {ADMIN_PAGE_SIZE} por página</span>
        <div className="flex gap-3">
          {page > 1 ? <Link href={'?page=' + (page - 1)} className="text-gold">Anterior</Link> : null}
          {overview.hasNextPage ? <Link href={'?page=' + (page + 1)} className="text-gold">Siguiente</Link> : null}
        </div>
      </div>
    </>
  )
}
