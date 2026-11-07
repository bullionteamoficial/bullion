'use client'

import { useCallback, useEffect, useState } from 'react'
import { Check, Copy, HelpCircle, Loader2, ShieldCheck, Wallet } from 'lucide-react'
import { useSelection, quoteSelection } from '@/lib/selection'
import { NETWORK_OPTIONS } from '@/lib/control-center-shared'
import { useLanguage } from '@/components/language-provider'

type Order = {
  id:string; networks:string[]; powers:number[]; amount:number|string; basePrice:number|string|null;
  renewal:number|string; chainId:number; status:string; address:string|null;
  txHash:string|null; expiresAt:string
}
const HELP = {
  es: {
    title:'Comprá tu licencia', subtitle:'Paga directamente con USDT por BNB Smart Chain (BEP20).',
    first:'Primer mes', renewal:'Renovación mensual', network:'Red de pago', buy:'Generar orden de pago',
    loading:'Generando orden…', wallet:'Dirección oficial para esta compra',
    copy:'Copiar dirección', copied:'Copiada', amount:'Importe exacto a recibir',
    quoteNote:'El monto USDT incluye una referencia de identificación de hasta 0,99 USDT, indicada antes de pagar.',
    noSelection:'Elegí tu Network y Power antes de continuar.',
    manual:'Esta configuración necesita cotización o revisión de la promoción Welcome. Contactá a un asesor.',
    waiting:'Esperando confirmación de la blockchain', activated:'¡Pago confirmado! Tu licencia está activa.',
    review:'La transferencia requiere revisión. No envíes otro pago; escribinos por soporte.',
    copyAmount:'Copiar importe',
    expired:'La orden venció. No envíes fondos a esta dirección; pedí asistencia.',
    error:'No pudimos abrir el pago. Puede que no haya direcciones disponibles; consultá con soporte.',
    guide:'¿Nunca pagaste con cripto?', guide1:'Abrí tu billetera o exchange (por ejemplo Binance).',
    guide2:'Elegí retirar/enviar USDT y seleccioná la red BNB Smart Chain (BEP20).',
    guide3:'Copiá la dirección que te muestra BULLION. Revisá letra por letra y asegurate de que la red sea BEP20.',
    guide4:'Enviá el importe indicado; si tu exchange cobra una comisión, agregala para que llegue la cantidad completa.',
    guide5:'Volvé a esta pantalla. La verificación es automática; no hace falta mandar capturas.',
    flag:'Si el exchange advierte que la dirección tiene un reporte o riesgo, no transfieras. Contactá al asesor para revisarlo.',
    safety:'No enviés otros tokens ni usés ERC20/TRC20. Las transferencias equivocadas pueden ser irrecuperables.',
    status:'Estado', refresh:'Actualizar estado', support:'¿Necesitás ayuda? Escribinos por los canales oficiales que aparecen al lado.',
  },
  en: {
    title:'Purchase your license', subtitle:'Pay directly with USDT on BNB Smart Chain (BEP20).',
    first:'First month', renewal:'Monthly renewal', network:'Payment network', buy:'Create payment order',
    loading:'Creating order…', wallet:'Official address for this purchase',
    copy:'Copy address', copied:'Copied', amount:'Exact amount to receive',
    quoteNote:'USDT payment amount includes a clearly shown identifying adjustment up to 0.99 USDT.',
    noSelection:'Select your Network and Power to continue.',
    manual:'This configuration needs a quote or Welcome approval. Please contact support.',
    waiting:'Waiting for blockchain confirmation', activated:'Payment confirmed! Your license is active.',
    review:'This transfer needs review. Do not pay again; contact support.',
    copyAmount:'Copy amount',
    expired:'The order expired. Do not send funds to this address; ask for support.',
    error:'Unable to create checkout. There may be no addresses available. Contact support.',
    guide:'New to crypto payments?', guide1:'Open your wallet or exchange (for example Binance).',
    guide2:'Choose to withdraw/send USDT using BNB Smart Chain (BEP20).',
    guide3:'Copy the BULLION address. Check the address carefully and ensure the network is BEP20.',
    guide4:'Send the amount shown, accounting for any exchange withdrawal fee.',
    guide5:'Return to this screen. Confirmation is automatic; screenshots are not required.',
    flag:'If your exchange warns about this address, do not transfer. Contact support to investigate.',
    safety:'Do not send other tokens or use ERC20/TRC20. Incorrect transfers may not be recoverable.',
    status:'Status',refresh:'Refresh status',support:'Need help? Use the official support channels alongside this checkout.',
  },
}

export function CryptoCheckoutPanel() {
  const {lang} = useLanguage()
  const c = HELP[lang]
  const {selection} = useSelection()
  const q = quoteSelection(selection)
  const multi = selection.networks.includes('MULTI')
  const networks = multi ? [...NETWORK_OPTIONS] : selection.networks.filter(n=>n!=='MULTI')
  const powers = selection.powers.map(p=>Number(p.replace('x','')))
  const ready = networks.length > 0 && !q.pending && !selection.welcome
  const [order,setOrder] = useState<Order|null>(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [copied,setCopied] = useState(false)
  const refresh = useCallback(async()=>{
    try {
      const response = await fetch('/api/checkout',{cache:'no-store'})
      if (!response.ok) return
      const data = await response.json()
      if (data.order) setOrder(data.order)
    } catch { /* transient network error; the order stays visible */ }
  },[])
  useEffect(()=>{
    void refresh()
    const id=window.setInterval(()=>{void refresh()},15000)
    return ()=>window.clearInterval(id)
  },[refresh])

  const createOrder=async()=>{
    if (!ready || busy) return
    setBusy(true);setError('')
    try {
      const response=await fetch('/api/checkout',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({networks,powers,welcome:false}),
      })
      if (!response.ok) throw Error('checkout_unavailable')
      await refresh()
    } catch {setError(c.error)}
    finally {setBusy(false)}
  }
  const canPay=order?.status==='awaiting_payment' && Boolean(order.address)
  const expired=order?.status==='expired' || Boolean(order && Date.parse(order.expiresAt)<Date.now())
  return (
    <section className="card-premium card-static rounded-2xl p-6 sm:p-7" aria-labelledby="crypto-buy-title">
      <div className="flex items-center gap-2 text-gold"><Wallet className="size-5"/><span className="text-xs font-semibold uppercase tracking-wider">USDT · BEP20</span></div>
      <h2 id="crypto-buy-title" className="mt-3 font-display text-xl font-bold text-foreground">{c.title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.subtitle}</p>
      <div className="mt-5 rounded-xl border border-gold/25 bg-gold/[0.04] p-4">
        <div className="flex justify-between gap-4 text-sm"><span>{order ? order.networks.join(' · ') : networks.length ? networks.join(' · ') : 'Network'}</span><span>Power x1{(order ? order.powers : powers).length?' + '+(order ? order.powers : powers).map(p=>'x'+p).join(' + '):''}</span></div>
        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
          <span className="text-sm text-muted-foreground">{c.first}</span>
          <span className="font-display text-2xl font-bold text-gold">{order?.basePrice != null ? 'USD '+order.basePrice : q.pending?'—':'USD '+q.firstMonth}</span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{c.renewal}: USD {order ? order.renewal : q.renewal}</p>
      </div>
      {!order ? (
        <>
          <p className="mt-4 text-sm text-muted-foreground">{networks.length===0?c.noSelection:!ready?c.manual:''}</p>
          <button type="button" onClick={createOrder} disabled={!ready||busy}
            className="btn-gold mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:opacity-50">
            {busy?<Loader2 className="size-4 animate-spin"/>:<Wallet className="size-4"/>}
            {busy?c.loading:c.buy}
          </button>
          {error?<p role="alert" className="mt-3 text-sm text-red-300">{error}</p>:null}
        </>
      ) : (
        <div className="mt-5 space-y-4">
          <p className="text-sm font-semibold text-gold">{order.status==='activated'?c.activated:order.status==='review'?c.review:expired?c.expired:c.waiting}</p>
          <div className="text-xs text-muted-foreground">{order.networks.join(' · ')} · Power x1{order.powers.length?' + '+order.powers.map(p=>'x'+p).join(' + '):''}</div>
          <div className="rounded-xl border border-white/10 bg-black/20 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm"><span>{c.amount}</span><strong className="text-lg text-gold">{order.amount} USDT</strong></div>
            {canPay && !expired ? <button type="button" onClick={()=>void navigator.clipboard?.writeText(String(order.amount))} className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/10 px-3 text-xs text-foreground"><Copy className="size-3.5"/>{c.copyAmount}</button>:null}
            <p className="mt-2 text-xs text-muted-foreground">{c.quoteNote}</p>
            <p className="mt-2 text-xs text-muted-foreground">{c.network}: BNB Smart Chain (BEP20)</p>
            {canPay && !expired ? (
              <div className="mt-4">
                <p className="text-xs text-muted-foreground">{c.wallet}</p>
                <p className="mt-2 break-all font-mono text-xs text-foreground">{order.address}</p>
                <button type="button" onClick={async()=>{
                  try {await navigator.clipboard.writeText(order.address!);setCopied(true)}
                  catch {setCopied(false)}
                }} className="btn-ghost mt-3 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm">
                  {copied?<Check className="size-4"/>:<Copy className="size-4"/>}{copied?c.copied:c.copy}
                </button>
              </div>
            ):null}
          </div>
          {expired && order.status!=='activated'
            ? <button type="button" onClick={()=>{setOrder(null);setCopied(false)}} className="btn-ghost inline-flex min-h-11 items-center rounded-full px-5 text-sm">{lang==='es'?'Crear otra orden':'Create another order'}</button>
            : <button type="button" onClick={()=>void refresh()}
              className="btn-ghost inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm">{c.refresh}</button>}
          {order.txHash && /^0x[a-fA-F0-9]{64}$/.test(order.txHash) ?
            <a href={'https://bscscan.com/tx/'+order.txHash} target="_blank" rel="noopener noreferrer" className="text-sm text-gold underline underline-offset-4">{lang==='es'?'Ver transferencia en BscScan':'View transfer on BscScan'}</a>:null}
          {order.status==='activated' ? <a href="/dashboard" className="btn-gold inline-flex min-h-11 items-center rounded-full px-5 text-sm">Dashboard</a>:null}
        </div>
      )}
      <details className="mt-6 rounded-xl border border-white/10 p-4">
        <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><HelpCircle className="size-4 text-gold"/>{c.guide}</summary>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          {[c.guide1,c.guide2,c.guide3,c.guide4,c.guide5].map((step,i)=><li key={i}>{step}</li>)}
        </ol>
        <p className="mt-4 text-xs leading-relaxed text-amber-200">{c.flag}</p>
      </details>
      <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0 text-gold"/>{c.safety}</p>
      <p className="mt-3 text-xs text-muted-foreground">{c.support}</p>
    </section>
  )
}
