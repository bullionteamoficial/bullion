import Link from 'next/link'
import { ArrowLeft, ExternalLink, RefreshCw, ShieldCheck, Wallet } from 'lucide-react'
import { getBullionWalletSummary } from '@/lib/crypto/wallet-balances'
import { getAdminCryptoOrders } from '@/lib/crypto/admin-orders'
import { assertPaymentRpcReady } from '@/lib/crypto/server'
import { requireAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'
export const metadata = { title:'BULLION · Billeteras' }

function formatBalance(value:string|null, precision=6) {
  if (value===null) return '—'
  const [whole,fraction=''] = value.split('.')
  return Number(whole).toLocaleString('es-AR') + (fraction ? ','+fraction.slice(0,precision).replace(/0+$/,'') : '')
}

export default async function AdminWalletsPage() {
  await requireAdmin()
  const [summary, activity, rpcCheck] = await Promise.all([
    getBullionWalletSummary(), getAdminCryptoOrders(),
    assertPaymentRpcReady().then(block=>({ok:true,block:block.toString()})).catch(()=>({ok:false,block:null})),
  ])
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Tesorería · USDT BEP20</p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Billeteras BULLION</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Saldos públicos consultados en BNB Smart Chain. No hay permisos para retirar fondos desde este panel.
          </p>
        </div>
        <Link href="/admin" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm"><ArrowLeft className="size-4"/> Resumen</Link>
      </div>
      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <div className="card-premium rounded-2xl p-5 sm:col-span-2">
          <div className="flex items-center justify-between"><span className="eyebrow">Saldo total monitoreado</span><Wallet className="size-5 text-gold"/></div>
          <p className="mt-4 font-display text-4xl font-semibold text-foreground">
            {summary.totalUsdt===null ? 'Sin verificar' : formatBalance(summary.totalUsdt,6) + ' USDT'}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            {summary.updatedAt ? 'Consulta en blockchain: '+new Date(summary.updatedAt).toLocaleString('es-AR',{timeZone:'America/Argentina/Buenos_Aires'}) : 'Esperando proveedor RPC y contrato USDT verificados.'}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">El saldo actual no equivale a ingresos por ventas. Transferencias externas o retiros modifican el saldo.</p>
        </div>
        <div className="card-premium rounded-2xl p-5">
          <p className="eyebrow">Estado del monitor</p>
          <p className="mt-5 flex items-center gap-2 text-sm font-medium">
            <ShieldCheck className="size-5 text-gold"/>
            {summary.configured && summary.totalUsdt!==null ? 'Conectado' : 'Configuración pendiente'}
          </p>
          <Link href="/admin/billeteras" className="mt-5 inline-flex items-center gap-2 text-sm text-gold"><RefreshCw className="size-4"/> Actualizar saldos</Link>
          <p className="mt-3 text-xs text-muted-foreground">Consulta pública: no modifica órdenes, fondos ni licencias.</p>
          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="text-xs text-muted-foreground">Proveedor para verificar pagos</p>
            <p className={rpcCheck.ok ? 'mt-2 text-sm font-medium text-emerald-300' : 'mt-2 text-sm font-medium text-amber-300'}>{rpcCheck.ok ? 'RPC y eventos BEP20 disponibles' : 'Monitoreo de pagos sin verificar'}</p>
            {rpcCheck.ok ? <p className="mt-1 text-xs text-muted-foreground">Bloque comprobado: {rpcCheck.block}</p> : null}
            <p className="mt-2 text-xs text-muted-foreground">Que el proveedor responda no significa que los cobros estén habilitados.</p>
          </div>
        </div>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {summary.wallets.map(wallet=>(
          <article key={wallet.id} className="card-premium rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">{wallet.name}</h2>
              <Wallet aria-hidden="true" className="size-5 text-gold"/>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Saldo USDT</p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground">{formatBalance(wallet.usdt)} {wallet.usdt!==null?'USDT':''}</p>
            <p className="mt-3 text-xs text-muted-foreground">Gas disponible: {formatBalance(wallet.bnb,8)} BNB</p>
            <p className="mt-4 break-all rounded-lg bg-white/[0.03] p-3 font-mono text-xs text-muted-foreground">{wallet.address}</p>
            {wallet.error ? <p className="mt-3 text-xs text-amber-300">{wallet.error}</p> : null}
            <a href={'https://bscscan.com/address/'+wallet.address} target="_blank" rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm text-gold">Ver movimientos en BscScan <ExternalLink className="size-4"/></a>
          </article>
        ))}
      </div>
      <section className="card-premium mt-7 rounded-2xl p-5 sm:p-7" aria-labelledby="crypto-orders-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Control comercial · BEP20</p>
            <h2 id="crypto-orders-title" className="mt-2 font-display text-xl font-bold">Últimas órdenes de pago</h2>
          </div>
          <span className="text-xs text-muted-foreground">Hasta 30 órdenes recientes</span>
        </div>
        {!activity.configured
          ? <p className="mt-5 text-sm text-muted-foreground">Historial pendiente de configuración en el entorno actual.</p>
          : activity.orders.length === 0
            ? <p className="mt-5 text-sm text-muted-foreground">Todavía no hay órdenes cripto registradas.</p>
            : <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead><tr className="border-b border-white/10 text-xs text-muted-foreground">
                    <th className="px-2 py-3 font-medium">Fecha</th>
                    <th className="px-2 py-3 font-medium">Cliente</th>
                    <th className="px-2 py-3 font-medium">Billetera</th>
                    <th className="px-2 py-3 font-medium">USDT</th>
                    <th className="px-2 py-3 font-medium">Estado</th>
                    <th className="px-2 py-3 font-medium">Transferencia</th>
                  </tr></thead>
                  <tbody>{activity.orders.map(order=>(
                    <tr key={order.id} className="border-b border-white/[0.07]">
                      <td className="px-2 py-3 text-xs text-muted-foreground">{new Date(order.created_at).toLocaleString('es-AR',{timeZone:'America/Argentina/Buenos_Aires'})}</td>
                      <td className="px-2 py-3"><Link className="text-gold hover:underline" href={'/admin/clients/'+order.user_id}>Ver cliente</Link></td>
                      <td className="px-2 py-3">{order.receive_address_id ? activity.labels[order.receive_address_id] ?? '—' : '—'}</td>
                      <td className="px-2 py-3 font-medium">{order.amount_usdt}</td>
                      <td className="px-2 py-3"><span className={order.status==='activated'?'text-emerald-300':order.status==='review'?'text-amber-300':'text-muted-foreground'}>{order.status==='activated'?'Licencia activada':order.status==='awaiting_payment'?'Esperando pago':order.status==='review'?'Revisión necesaria':order.status==='expired'?'Vencida':order.status}</span></td>
                      <td className="px-2 py-3">{order.tx_hash
                        ? <a href={'https://bscscan.com/tx/'+order.tx_hash} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">BscScan</a>
                        : '—'}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>}
      </section>
      <p className="mt-6 text-sm text-muted-foreground">Los saldos muestran fondos existentes en cadena y no sustituyen al registro de ventas. Las billeteras permanecen bloqueadas para cobros hasta que el circuito esté validado.</p>
    </>
  )
}
