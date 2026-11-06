import Link from 'next/link'
import { ArrowRight, BarChart3, CheckCircle2, CreditCard, ExternalLink, MailCheck, UserRoundPlus } from 'lucide-react'
import { formatDateTime } from '@/lib/control-center-shared'
import { getCommercialFunnel, type FunnelWindow } from '@/lib/supabase/commercial-funnel'

export const metadata = {
  title: 'Embudo comercial | BULLION',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

function Rate({ part, whole }: { part: number; whole: number }) {
  return <span className="font-mono text-xs tabular-nums text-muted-foreground">{whole > 0 ? ((part / whole) * 100).toFixed(1) + '%' : '—'}</span>
}

export default async function FunnelPage({ searchParams }: { searchParams: Promise<{ periodo?: string }> }) {
  const { periodo } = await searchParams
  const window: FunnelWindow = periodo === '7d' || periodo === '30d' ? periodo : 'all'
  const funnel = await getCommercialFunnel(window)
  const rows = [
    { title: 'Registrados', value: funnel.registered, icon: UserRoundPlus, description: 'Crearon una cuenta BULLION', href: '/admin/clients' },
    { title: 'Email confirmado', value: funnel.confirmed, icon: MailCheck, description: 'Confirmaron su dirección de correo', href: '/admin/oportunidades' },
    { title: 'Solicitaron una licencia', value: funnel.requested, icon: CheckCircle2, description: 'Personas distintas con una solicitud', href: '/admin/requests' },
    { title: 'Clientes con primer pago', value: funnel.paid, icon: CreditCard, description: 'Pago del primer mes confirmado y registrado', href: '/admin/requests' },
  ]
  const stages = [funnel.registered, funnel.confirmed, funnel.requested, funnel.paid]
  const maxStage = Math.max(1, ...stages)

  return (
    <>
      <p className="eyebrow">Crecimiento y ventas</p>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Embudo comercial</h1>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        Entendé cuántas personas avanzan desde el registro hasta su primera compra. Los datos salen de Supabase y se actualizan cuando abrís esta página.
      </p>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Período de los registros">
        {([
          ['7d', 'Últimos 7 días'], ['30d', 'Últimos 30 días'], ['all', 'Histórico completo'],
        ] as const).map(([key, title]) =>
          <Link key={key} href={key === 'all' ? '/admin/embudo' : '/admin/embudo?periodo=' + key}
            aria-current={window === key ? 'page' : undefined}
            className={`inline-flex min-h-10 items-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${window === key ? 'border-gold/60 bg-gold/10 text-gold' : 'border-white/10 text-muted-foreground hover:text-foreground'}`}>
            {title}
          </Link>)}
      </nav>

      {funnel.error ? (
        <div role="alert" className="mt-6 rounded-xl border border-amber-300/30 p-5 text-sm text-amber-200">
          No se pudieron consultar todos los registros. No mostramos cifras parciales para evitar conclusiones incorrectas.
        </div>
      ) : (
        <>
          <section className="mt-6 rounded-2xl border border-gold/20 bg-[#111115]/90 p-4 sm:p-6" aria-label="Etapas del embudo">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">Del registro al cliente</h2>
              <span className="font-mono text-[10px] text-muted-foreground">Cohorte de registros</span>
            </div>
            <div className="mt-5 space-y-5">
              {rows.map((row, i) => {
                const Icon = row.icon
                const percentage = maxStage ? row.value / maxStage * 100 : 0
                return (
                  <div key={row.title} className="space-y-2">
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <Icon className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true"/>
                        <div>
                          <Link href={row.href} className="text-sm font-semibold text-foreground underline-offset-4 hover:text-gold hover:underline">{row.title}</Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">{row.description}</p>
                        </div>
                      </div>
                      <div className="flex items-baseline gap-3">
                        {i > 0 ? <Rate part={row.value} whole={funnel.registered} /> : null}
                        <span className="font-display text-2xl font-black tabular-nums text-gold">{row.value}</span>
                      </div>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,#8a692f,#e8c477)]"
                        style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-muted-foreground">
              {window === 'all' ? 'Histórico: todos los usuarios registrados.' : 'La selección filtra por fecha de registro, no por fecha de pago.'}
              {' '}Una persona que se registró durante este período puede solicitar o pagar después. Las etapas se calculan sobre ese mismo grupo de usuarios.
            </p>
          </section>

          <section className="mt-5 grid gap-4 sm:grid-cols-3" aria-label="Indicadores comerciales">
            <div className="card-premium rounded-2xl p-4">
              <p className="text-xs text-muted-foreground">Registros que solicitaron</p>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="font-display text-3xl font-black tabular-nums text-foreground">{funnel.registered ? (funnel.requested / funnel.registered * 100).toFixed(1) + '%' : '—'}</p>
              </div>
            </div>
            <div className="card-premium rounded-2xl p-4">
              <p className="text-xs text-muted-foreground">Solicitantes que pagaron</p>
              <p className="mt-3 font-display text-3xl font-black tabular-nums text-foreground">{funnel.requested ? (funnel.paid / funnel.requested * 100).toFixed(1) + '%' : '—'}</p>
            </div>
            <div className="card-premium rounded-2xl p-4">
              <p className="text-xs text-muted-foreground">Ingresos de primeros pagos</p>
              <p className="mt-3 font-display text-3xl font-black tabular-nums text-foreground">USD {funnel.firstMonthRevenueUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
          </section>

          <p className="mt-3 text-xs text-muted-foreground">Actualizado: {formatDateTime(funnel.updatedAt)} · Primeros pagos registrados en BULLION, no licencias gratuitas ni activaciones manuales.</p>
        </>
      )}

      <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><BarChart3 className="size-5 text-gold" aria-hidden="true"/> Visitas y fuentes de tráfico</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Las visitas y los clics comerciales ya se registran con Vercel Web Analytics. Consultalos allí para ver visitantes, páginas vistas, campañas y dispositivos. Todavía no están sincronizados automáticamente con este panel.
        </p>
        <a href="https://vercel.com/" target="_blank" rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-gold/30 px-4 text-xs font-semibold text-gold hover:bg-gold/10">
          Abrir Vercel Analytics <ExternalLink className="size-3.5" aria-hidden="true"/>
        </a>
        <p className="mt-3 text-xs text-muted-foreground">
          No calculamos «visita → registro» mezclando visitas de un período con registros históricos. Para una conversión exacta de visitantes necesitamos conectar ambas mediciones por un mismo período y criterio.
        </p>
      </section>

      <div className="mt-6 flex flex-wrap gap-4 text-sm">
        <Link href="/admin/oportunidades" className="inline-flex items-center gap-2 font-semibold text-gold hover:underline">Gestionar oportunidades <ArrowRight className="size-4" aria-hidden="true"/></Link>
        <Link href="/admin/requests" className="inline-flex items-center gap-2 font-semibold text-gold hover:underline">Ver solicitudes <ArrowRight className="size-4" aria-hidden="true"/></Link>
      </div>
    </>
  )
}
