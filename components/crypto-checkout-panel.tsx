'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Check, CheckCircle2, Clock3, Copy, ExternalLink, HelpCircle, Loader2, RefreshCw, ShieldCheck, Wallet } from 'lucide-react'
import { useSelection, quoteSelection } from '@/lib/selection'
import { NETWORK_OPTIONS } from '@/lib/control-center-shared'
import { useLanguage } from '@/components/language-provider'
import { CryptoPaymentHelp } from '@/components/crypto-payment-help'
import { NowPaymentsCheckout } from '@/components/nowpayments-checkout'

type Order = {
  id:string; networks:string[]; powers:number[]; amount:number|string; basePrice:number|string|null;
  renewal:number|string; chainId:number; status:string; address:string|null;
  txHash:string|null; expiresAt:string; method?:'usdt-bep20'|'usdt-trc20';createdAt?:string
}
const HELP = {
  es: {
    title:'Comprá tu licencia', subtitle:'Paga directamente con USDT por BNB Smart Chain (BEP20).',
    first:'Primer mes', renewal:'Renovación mensual', network:'Red de pago', buy:'Generar orden de pago',
    loading:'Generando orden…', wallet:'Dirección oficial para esta compra',
    copy:'Copiar dirección', copied:'Copiada', amount:'Importe exacto a recibir',
    quoteNote:'El monto USDT incluye una referencia de identificación de hasta 0,99 USDT, indicada antes de pagar.',
    noSelection:'Elegí tu Network y Power antes de continuar.',
    manual:'Esta configuración requiere cotización. Seleccioná una sola Network para usar Welcome.',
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
    manual:'This selection requires a quote. Choose a single Network to use Welcome.',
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

export function CryptoCheckoutPanel({tronAvailable=false}:{tronAvailable?:boolean}) {
  const {lang} = useLanguage()
  const c = HELP[lang]
  const {selection} = useSelection()
  const q = quoteSelection(selection)
  const multi = selection.networks.includes('MULTI')
  const networks = multi ? [...NETWORK_OPTIONS] : selection.networks.filter(n=>n!=='MULTI')
  const powers = selection.powers.map(p=>Number(p.replace('x','')))
  const ready = networks.length > 0 && !q.pending
  const [order,setOrder] = useState<Order|null>(null)
  const [paymentMethod,setPaymentMethod] = useState<'bep20'|'tron'>('bep20')
  const isTron=order ? order.method==='usdt-trc20' : paymentMethod==='tron'
  const [providerOrderOpen,setProviderOrderOpen] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [copied,setCopied] = useState(false)
  const [copiedAmount,setCopiedAmount] = useState(false)
  const refresh = useCallback(async()=>{
    try {
      const urls=tronAvailable?['/api/checkout','/api/checkout/tron']:['/api/checkout']
      const responses=await Promise.all(urls.map(url=>fetch(url,{cache:'no-store'})))
      const data=await Promise.all(responses.map(async r=>r.ok?await r.json():{order:null}))
      const orders=(data.map(d=>d.order).filter(Boolean) as Order[])
      // Always prefer a pending order, regardless of the selected payment network.
      const active=orders.filter(o=>o.status==='awaiting_payment'&&Date.parse(o.expiresAt)>Date.now())
      const newest=(active.length?active:orders).sort(
        (a,b)=>Date.parse(b.createdAt??'1970-01-01')-Date.parse(a.createdAt??'1970-01-01')
      )[0]
      if(newest){
        setOrder(newest)
        setPaymentMethod(newest.method==='usdt-trc20'?'tron':'bep20')
      }
    }catch{/* Network interruption should never erase the displayed payment address. */}
  },[tronAvailable])
  useEffect(()=>{
    void refresh()
    const id=window.setInterval(()=>{void refresh()},15000)
    return ()=>window.clearInterval(id)
  },[refresh])

  const createOrder=async()=>{
    if (!ready || busy || providerOrderOpen) return
    setBusy(true);setError('')
    try {
      const response=await fetch(paymentMethod==='tron'?'/api/checkout/tron':'/api/checkout',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({networks,powers,welcome:q.welcomeApplied}),
      })
      if (!response.ok) throw Error('checkout_unavailable')
      await refresh()
    } catch {setError(c.error)}
    finally {setBusy(false)}
  }
  const canPay=order?.status==='awaiting_payment' && Boolean(order.address)
  const expired=order?.status==='expired' || Boolean(order && Date.parse(order.expiresAt)<Date.now())
  return (
    <section className="relative overflow-hidden rounded-[1.75rem] border border-gold/25 bg-[radial-gradient(ellipse_at_top_right,rgba(214,175,98,0.08),transparent_52%),linear-gradient(145deg,#171717,#0b0b0d_70%)] p-5 shadow-[0_18px_70px_-40px_rgba(0,0,0,0.8)] sm:p-8" aria-labelledby="crypto-buy-title">
      <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" aria-hidden="true" />
      <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.07] px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold">
        <Wallet className="size-4" aria-hidden="true" /> USDT · {isTron?'TRC20':'BEP20'}
      </div>
      <h2 id="crypto-buy-title" className="mt-5 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{c.title}</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{isTron ? (lang==='es'?'Pagá con USDT por TRON (TRC20).':'Pay with USDT on TRON (TRC20).'):c.subtitle}</p>

      {tronAvailable && !order && <div role="group" aria-label={lang==='es'?'Seleccioná la red de pago':'Select payment network'} className="mt-6 grid grid-cols-2 gap-3">{(['bep20','tron'] as const).map(method=><button key={method} type="button" aria-pressed={paymentMethod===method} onClick={()=>setPaymentMethod(method)} className={'rounded-xl border px-3 py-4 text-left transition '+(paymentMethod===method?'border-gold/70 bg-gold/[0.10] text-foreground':'border-white/15 bg-white/[0.025] text-muted-foreground hover:border-gold/40')}><span className="block text-sm font-bold">USDT · {method==='tron'?'TRC20':'BEP20'}</span><span className="mt-1 block text-xs">{method==='tron'?'TRON':'BNB Smart Chain'}</span></button>)}</div>}

      <div className="mt-7 overflow-hidden rounded-2xl border border-gold/20 bg-white/[0.025] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-foreground">
          <span>{order ? order.networks.join(' · ') : networks.length ? networks.join(' · ') : 'Network'}</span>
          <span className="rounded-full border border-white/10 bg-black/25 px-3 py-1.5 text-xs text-foreground/80">Power x1{(order ? order.powers : powers).length ? ' + ' + (order ? order.powers : powers).map(p => 'x' + p).join(' + ') : ''}</span>
        </div>
        <div className="mt-5 grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2 sm:gap-8">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{c.first}</p>
            <p className="mt-1 font-display text-3xl font-bold tracking-tight text-gold">{order?.basePrice != null ? 'USD ' + order.basePrice : q.pending ? '—' : 'USD ' + q.firstMonth}</p>
          </div>
          <div className="sm:border-l sm:border-white/10 sm:pl-7">
            <p className="text-xs font-medium text-muted-foreground">{c.renewal}</p>
            <p className="mt-2 font-display text-xl font-semibold text-foreground">USD {order ? order.renewal : q.renewal}</p>
            <p className="mt-1 text-xs text-muted-foreground">{lang === 'es' ? 'Renovación opcional' : 'Optional renewal'}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-gold/25 bg-white/[0.025] px-4 py-3" aria-labelledby="checkout-license-disclosure">
        <h3 id="checkout-license-disclosure" className="text-sm font-semibold text-foreground">{lang === 'es' ? 'Rendimiento estimado según tu potencia' : 'Estimated performance based on your power'}</h3>
        <p className="mt-1 text-sm leading-relaxed text-foreground/90">{lang === 'es' ? 'Los valores de rendimiento son ilustrativos y no representan ganancias reales de minería ni fondos disponibles para retirar. La compra corresponde a una licencia de acceso al software.' : 'Performance values are illustrative and do not represent actual mining earnings or funds available for withdrawal. Your purchase is a software access license.'}</p>
      </div>

      {!order ? (
        <>
          {(networks.length === 0 || !ready) && <p className="mt-5 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-muted-foreground">{networks.length === 0 ? c.noSelection : c.manual}</p>}
          <button type="button" onClick={createOrder} disabled={!ready || busy || providerOrderOpen}
            className="btn-gold mt-6 flex min-h-14 w-full items-center justify-center gap-3 rounded-full px-6 py-3.5 text-sm font-bold shadow-[0_12px_35px_-22px_rgba(214,175,98,0.75)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Wallet className="size-4" aria-hidden="true" />}
            {busy ? c.loading : c.buy}
            {!busy && <ArrowRight className="size-4" aria-hidden="true" />}
          </button>
          {error && <p role="alert" className="mt-3 rounded-lg border border-red-400/25 bg-red-400/5 px-4 py-3 text-sm text-red-300">{error}</p>}
        </>
      ) : (
        <div className="mt-7 space-y-5">
          <div role="status" className={`flex items-start gap-3 rounded-xl border px-4 py-4 ${order.status === 'activated' ? 'border-emerald-400/30 bg-emerald-400/5 text-emerald-300' : order.status === 'review' || expired ? 'border-amber-400/30 bg-amber-400/5 text-amber-200' : 'border-gold/30 bg-gold/[0.055] text-gold'}`}>
            {order.status === 'activated' ? <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <Clock3 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}
            <div>
              <p className="text-sm font-semibold">{order.status === 'activated' ? c.activated : order.status === 'review' ? c.review : expired ? c.expired : c.waiting}</p>
              <p className="mt-1 text-xs opacity-80">{order.networks.join(' · ')} · Power x1{order.powers.length ? ' + ' + order.powers.map(p => 'x' + p).join(' + ') : ''}</p>
            </div>
          </div>

          {canPay && !expired && (
            <div className="space-y-5 rounded-2xl border border-white/10 bg-black/30 p-4 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div><p className="text-xs uppercase tracking-[0.1em] text-muted-foreground">{c.amount}</p><p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-gold sm:text-4xl">{order.amount} <span className="text-lg">USDT</span></p></div>
                <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(String(order.amount));setCopiedAmount(true)}catch{setCopiedAmount(false)}}} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/30 px-4 text-xs font-semibold text-gold transition hover:bg-gold/10"><Copy className="size-4" aria-hidden="true" />{copiedAmount ? c.copied : c.copyAmount}</button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.025] p-3 text-xs"><span className="text-muted-foreground">{c.network}</span><strong className="text-foreground">{isTron?'TRON (TRC20)':'BNB Smart Chain (BEP20)'}</strong></div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">{c.wallet}</p>
                <div className="mt-2 flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111114] p-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="break-all font-mono text-xs leading-relaxed text-foreground sm:text-sm">{order.address}</p>
                  <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(order.address!);setCopied(true)}catch{setCopied(false)}}} className="btn-ghost inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-xs"><Copy className="size-4" aria-hidden="true" />{copied ? c.copied : c.copy}</button>
                </div>
              </div>
              <p className="border-t border-white/10 pt-4 text-xs leading-relaxed text-muted-foreground">{c.quoteNote}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {expired && order.status !== 'activated'
              ? <button type="button" onClick={()=>{setOrder(null);setCopied(false);setCopiedAmount(false)}} className="btn-ghost inline-flex min-h-11 items-center rounded-full px-5 text-sm">{lang === 'es' ? 'Crear otra orden' : 'Create another order'}</button>
              : <button type="button" onClick={()=>void refresh()} className="btn-ghost inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm"><RefreshCw className="size-4" aria-hidden="true" />{c.refresh}</button>}
            {order.txHash && (isTron ? /^[a-fA-F0-9]{64}$/.test(order.txHash) : /^0x[a-fA-F0-9]{64}$/.test(order.txHash)) && <a href={(isTron?'https://tronscan.org/#/transaction/':'https://bscscan.com/tx/') + order.txHash} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-gold hover:underline">{isTron?'TronScan':'BscScan'}<ExternalLink className="size-3.5" aria-hidden="true" /></a>}
          </div>
          {order.status === 'activated' && <a href="/dashboard" className="btn-gold inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold">{lang === 'es' ? 'Ir a mi dashboard' : 'Go to dashboard'}<ArrowRight className="size-4" aria-hidden="true" /></a>}
        </div>
      )}

      <NowPaymentsCheckout purchase={{networks,powers}} purpose="license" ready={ready}
        blockedByOther={Boolean(order && (['review','detected','confirmed','activating'].includes(order.status) || (order.status==='awaiting_payment'&&!expired)))}
        onOpenChange={setProviderOrderOpen} />
      <div className="mt-6"><CryptoPaymentHelp location="checkout" compact method={isTron?'tron':'bep20'} /></div>

      <details className="group mt-7 rounded-xl border border-white/10 bg-white/[0.018] p-4 transition hover:border-gold/25">
        <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground"><HelpCircle className="size-4 text-gold" aria-hidden="true" />{c.guide}</summary>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">{[c.guide1,isTron?(lang==='es'?'Elegí retirar/enviar USDT mediante TRON (TRC20).':'Choose to send USDT via TRON (TRC20).'):c.guide2,isTron?(lang==='es'?'Copiá únicamente la dirección TRON que figura en tu orden.':'Copy only the TRON address shown in your order.'):c.guide3,c.guide4,c.guide5].map((step,i)=><li key={i}>{step}</li>)}</ol>
        <p className="mt-4 text-xs leading-relaxed text-amber-200">{c.flag}</p>
      </details>
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-gold/15 bg-gold/[0.03] p-4"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" /><p className="text-xs leading-relaxed text-muted-foreground">{isTron?(lang==='es'?'Enviá únicamente USDT mediante TRON (TRC20) a esta dirección. No uses BEP20 ni ERC20; una red incorrecta puede causar la pérdida del pago.':'Send USDT only through TRON (TRC20). Do not use BEP20 or ERC20; sending on the wrong network may cause loss.'):c.safety}</p></div>
      <p className="mt-4 text-xs text-muted-foreground">{c.support}</p>
    </section>
  )
}
