import Link from 'next/link'
import { ArrowLeft, ExternalLink, RefreshCw, ShieldCheck, Wallet } from 'lucide-react'
import { getBullionWalletSummary } from '@/lib/crypto/wallet-balances'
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
  const summary = await getBullionWalletSummary()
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
      <p className="mt-6 text-sm text-muted-foreground">Las tres direcciones están registradas para monitoreo. Recibir fondos y activar pagos en producción requiere una validación adicional y un checkout habilitado.</p>
    </>
  )
}
