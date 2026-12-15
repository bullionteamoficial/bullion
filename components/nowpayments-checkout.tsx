'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2, Wallet, Copy, CheckCircle2, RefreshCw } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

const CURRENCIES=[
  ['usdtbsc','USDT','BNB Smart Chain (BEP20)'],
  ['usdttrc20','USDT','TRON (TRC20)'],
  ['usdterc20','USDT','Ethereum (ERC20)'],
  ['btc','BTC','Bitcoin'],
  ['eth','ETH','Ethereum'],
] as const
type Currency=typeof CURRENCIES[number][0]
type Purchase={networks:string[];powers:number[]}|{upgrade:{kind:'network';id:string}|{kind:'power';id:number}}
type Order={id:string;networks:string[];powers:number[];price:number;renewal:number;currency:Currency;
  status:'creating'|'pending'|'review'|'expired'|'activated'|'refunded';providerStatus:string|null;
  address:string|null;amount:string|null;extraId:string|null;quoteExpiresAt:string|null;purpose:'license'|'upgrade'}
function isOpen(order:Order|null){return !!order&&['creating','pending','review'].includes(order.status)}
function amountText(value:string){return value.includes('.')?value.replace(/0+$/,'').replace(/\.$/,''):value}

type Previous = {until:string|null}
type Snapshot = {currencies:Currency[]; order:Order|null; previous?:Previous}

export function NowPaymentsCheckout({purchase,purpose,ready,price,renewal,unavailableReason,onActivated}:{
  purchase:Purchase; purpose:'license'|'upgrade'; ready:boolean; price:number; renewal:number
  unavailableReason:string; onActivated:()=>void
}){
  const {lang}=useLanguage()
  const es=lang==='es'
  const [order,setOrder]=useState<Order|null>(null)
  const [previous,setPrevious]=useState<Previous|null>(null)
  const [state,setState]=useState<'loading'|'ok'|'failed'>('loading')
  const [currencies,setCurrencies]=useState<Currency[]>([])
  const [currency,setCurrency]=useState<Currency|''>('')
  const [accepted,setAccepted]=useState('')
  const selection=JSON.stringify([purpose,purchase,currency,price])
  const consent=accepted===selection
  const requestVersion=useRef(0)
  const submitting=useRef(false)
  const wasWaiting=useRef(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [copied,setCopied]=useState('')
  const [clock,setClock]=useState(Date.now)
  const endpoint='/api/checkout/nowpayments?purpose='+purpose

  const refresh=useCallback(async()=>{
    if(submitting.current)return
    const version=++requestVersion.current
    try{
      const r=await fetch(endpoint,{cache:'no-store'})
      if(!r.ok)throw Error('checkout_unavailable')
      const data=await r.json() as Snapshot
      if(version!==requestVersion.current)return
      const offered=CURRENCIES.filter(([c])=>data.currencies.includes(c)).map(([c])=>c)
      setCurrencies(offered)
      setCurrency(prev=>prev && offered.includes(prev)?prev:'')
      setPrevious(data.previous??null)
      if(wasWaiting.current&&!data.previous)onActivated()
      wasWaiting.current=!!data.previous
      setOrder(prev=>{
        // A receipt from an earlier purchase must not prevent renewal.
        if(data.order?.status==='activated'&&data.order.id!==prev?.id)return null
        return data.order
      })
      if(data.previous||isOpen(data.order)||data.order?.status==='activated')setError('')
      setState('ok')
      setClock(Date.now())
    }catch{
      if(version===requestVersion.current)setState('failed')
    }
  },[endpoint,onActivated])
  useEffect(()=>{void refresh();return ()=>{requestVersion.current++}},[refresh])
  const active=isOpen(order)
  useEffect(()=>{
    if(!previous&&!active&&state!=='failed')return
    const t=window.setInterval(()=>void refresh(),30_000)
    return ()=>window.clearInterval(t)
  },[refresh,active,previous,state])
  useEffect(()=>{
    if(!order?.quoteExpiresAt||!active)return
    const tick=window.setInterval(()=>setClock(Date.now()),1000)
    return ()=>window.clearInterval(tick)
  },[active,order?.quoteExpiresAt])
  useEffect(()=>{if(order?.status==='activated')onActivated()},[order?.status,onActivated])

  const canCreate=state==='ok'&&!previous&&!active&&order?.status!=='activated'&&ready&&currencies.length>0
  const start=async()=>{
    if(!canCreate||busy||!consent||!currency||!currencies.includes(currency)||submitting.current)return
    submitting.current=true
    requestVersion.current++
    setBusy(true);setError('');setCopied('')
    try{
      const resp=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...purchase,currency,expectedPrice:price,consent:'simulator-no-earnings-v1'})})
      const data=await resp.json() as {order?:Order;error?:string}
      if(!resp.ok||!data.order)throw Error(data.error||'not_ready')
      setClock(Date.now())
      setOrder(data.order)
      setAccepted('')
    }catch(err){
      const code=err instanceof Error?err.message:''
      setError(code==='price_changed'||code==='welcome_already_used'
        ? (es?'El precio cambió. Recargá la página para revisar el total.':'The price changed. Reload the page to check your total.')
        : code.startsWith('currency_')
          ? (es?'Esta opción no está disponible para ese importe. Elegí otra moneda o red.':'This option is unavailable for this amount. Choose another currency or network.')
          : (es?'No pudimos confirmar la orden. No envíes fondos. Actualizá el estado o contactá a soporte.':'Order unconfirmed. Do not send funds. Refresh the status or contact support.'))
      submitting.current=false
      await refresh()
    }finally{submitting.current=false;setBusy(false)}
  }
  const copy=async(value:string,label:string)=>{
    try{await navigator.clipboard.writeText(value);setCopied(label+value)}
    catch{setError(es?'Seleccioná el texto y copialo manualmente.':'Select the text and copy it manually.')}
  }
  const bound=active||order?.status==='activated'
  const selected='networks' in purchase
    ? [purchase.networks.join(' · '), ...purchase.powers.map(p=>'x'+p)].filter(Boolean).join(' · ')
    : purchase.upgrade.kind==='power'?'Power x'+purchase.upgrade.id:'Network '+purchase.upgrade.id
  const description=bound&&order
    ? [order.networks.join(' · '),...order.powers.map(p=>'x'+p)].join(' · ') : selected
  const remaining=Math.max(0,Math.ceil((Date.parse(order?.quoteExpiresAt??'')-clock)/1000))
  const payable=order?.status==='pending'&&order.providerStatus==='waiting'&&order.address&&order.amount&&remaining>0
  const label=CURRENCIES.find(([c])=>c===order?.currency)?.slice(1).join(' · ')??''
  const waitUntil=previous?.until?new Date(previous.until).toLocaleTimeString(es?'es-AR':'en-US',{hour:'2-digit',minute:'2-digit'}):''
  return <section className="min-w-0 space-y-4 text-sm" aria-label="NOWPayments" aria-busy={busy}>
    <div className="flex items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-gold"><Wallet className="size-5" aria-hidden="true"/>NOWPayments</h3>
      {!previous&&(bound||ready)&&<strong className="font-display text-2xl font-bold tabular-nums">USD {bound&&order?order.price:price}</strong>}
    </div>
    {!previous&&(bound||ready)&&<div className="border-b border-white/10 pb-3">
      <p className="break-words font-medium">{description}</p>
      <p className="mt-1 text-xs text-foreground/80">{es?'Renovación opcional':'Optional renewal'} · USD {bound&&order?order.renewal:renewal}{es?'/mes':'/month'}</p>
    </div>}
    {state==='loading'&&<p role="status">{es?'Consultando opciones de pago…':'Checking payment options…'}</p>}
    {previous&&<div role="status" className="rounded-xl border border-amber-400/30 bg-amber-400/5 p-4 text-amber-200">
      <p>{waitUntil?(es?'Tu orden anterior vence a las '+waitUntil+'. Si no pagaste, esperá a que venza para crear una nueva.':'Your previous order expires at '+waitUntil+'. If unpaid, wait for it to expire before starting a new order.'):(es?'Estamos verificando tu pago anterior.':'We are checking your earlier payment.')}</p>
      <p className="mt-2">{es?'No uses la dirección anterior. Si ya enviaste fondos, no vuelvas a pagar.':'Do not use the old address. If you already sent funds, do not pay again.'}</p>
    </div>}
    {state==='failed'||(state==='ok'&&!previous&&!bound&&ready&&!currencies.length)
      ? <p role="alert" className="text-amber-200">{es?'No pudimos actualizar el pago. Volvé a intentarlo antes de enviar fondos.':'Unable to update payment details. Try again before sending funds.'}</p>
      : !bound&&!previous&&!ready&&<p>{unavailableReason}</p>}
    {canCreate&&<>
      <fieldset disabled={busy}>
        <legend className="mb-2 font-semibold">{es?'Moneda y red de pago':'Payment currency and network'}</legend>
        <div className="grid gap-2">
          {CURRENCIES.filter(([code])=>currencies.includes(code)).map(([code,coin,network])=>
            <label key={code} className={'flex min-h-12 min-w-0 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition focus-within:ring-2 focus-within:ring-gold '+(currency===code?'border-gold bg-gold/10':'border-white/15 bg-white/[0.025] hover:border-gold/60')}>
              <input type="radio" name={'payment-'+purpose} value={code} checked={currency===code} className="size-4 shrink-0 accent-[#d6af62]"
                onChange={()=>{setCurrency(code);setAccepted('');setError('')}}/>
              <strong className="w-12 shrink-0">{coin}</strong>
              <span className="ml-auto min-w-0 text-right text-xs leading-snug text-foreground/90 sm:text-sm">{network}</span>
            </label>)}
        </div>
      </fieldset>
      <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-foreground/90 sm:text-sm">
        <input type="checkbox" disabled={busy} checked={consent} onChange={e=>setAccepted(e.currentTarget.checked?selection:'')} className="mt-0.5 size-5 shrink-0 accent-[#d6af62]"/>
          <span>{es?'Entiendo que compro una licencia de simulación de minería. Los HITS y valores mostrados no son ganancias reales ni fondos retirables.':'I understand that I am purchasing a mining simulator license. Displayed HITS and values are not actual earnings or withdrawable funds.'}</span>
        </label>
        <button type="button" onClick={()=>void start()} disabled={busy||!currency||!consent} className="btn-gold flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 py-3 font-semibold disabled:opacity-50">
          {busy&&<Loader2 className="size-4 animate-spin" aria-hidden="true"/>}{busy?(es?'Generando orden…':'Creating order…'):(es?'Generar orden de pago':'Create payment order')}
        </button>
      </>}
      {order&&!previous&&<div className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-3">
        <p role="status" className="font-semibold text-foreground">{order.providerStatus==='refunded'||order.status==='refunded'?(es?'Reembolso registrado. Contactá a soporte.':'Refund recorded. Contact support.'):
          order.status==='activated'?(es?'Pago confirmado y licencia activa':'Payment confirmed and license active'):
          order.status==='expired'?(es?'Orden vencida. No envíes fondos.':'Order expired. Do not send funds.'):
          order.status==='review'||order.status==='creating'||order.providerStatus==='partially_paid'?(es?'Orden en revisión. No envíes otro pago.':'Order requires review. Do not send another payment.'):
          payable&&state==='ok'?(es?'Orden lista para pagar':'Ready for payment'):
          (es?'Esperando confirmación de NOWPayments':'Waiting for NOWPayments confirmation')}</p>
        <p className="text-sm font-semibold text-gold">{label}</p>
        {payable&&state==='ok'&&<>
          <p className="text-xs tabular-nums">{es?'Cotización válida por ':'Quote valid for '}{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</p>
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/20 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{es?'Importe exacto':'Exact amount'}</p>
                <p className="mt-1 break-all text-lg font-bold tabular-nums text-gold">{amountText(order.amount!)} <span className="text-xs">{label}</span></p>
              </div>
              <button type="button" onClick={()=>void copy(amountText(order.amount!),'amount')} className="btn-ghost inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs"><Copy className="size-4" aria-hidden="true"/>{copied==='amount'+amountText(order.amount!)?(es?'Copiado':'Copied'):(es?'Copiar importe':'Copy amount')}</button>
            </div>
            <div className="border-t border-white/10 pt-3">
              <p className="text-xs text-muted-foreground">{es?'Dirección de esta orden':'Order address'}</p>
              <p dir="ltr" className="mt-2 select-all break-all font-mono text-sm leading-relaxed">{order.address}</p>
              <button type="button" onClick={()=>void copy(order.address!,'address')} className="btn-ghost mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs"><Copy className="size-4" aria-hidden="true"/>{copied==='address'+order.address?(es?'Copiada':'Copied'):(es?'Copiar dirección':'Copy address')}</button>
            </div>
          </div>
          {order.extraId&&<><p className="text-xs text-amber-200">{es?'Memo / etiqueta obligatoria':'Required memo / tag'}: {order.extraId}</p><button type="button" onClick={()=>void copy(order.extraId!,'memo')} className="btn-ghost min-h-10 rounded-lg px-3 text-xs">{copied==='memo'+order.extraId?(es?'Copiado':'Copied'):(es?'Copiar etiqueta':'Copy tag')}</button></>}
          <p className="text-xs leading-relaxed text-amber-200">{es?'Usá solo la moneda y red indicadas. Otra red puede causar la pérdida de fondos. Si ya pagaste, no repitas el envío.':'Use only the coin and network shown. A different network can result in lost funds. If you already paid, do not send again.'}</p>
        </>}
        {order.status==='pending'&&order.providerStatus==='waiting'&&!payable&&<p className="text-xs text-amber-200">{es?'Instrucciones no disponibles o vencidas. Actualizá el estado antes de enviar fondos.':'Payment instructions unavailable or expired. Refresh the status before sending funds.'}</p>}
        {order.status==='activated'&&<a href="/dashboard" className="inline-flex items-center gap-2 text-sm text-gold"><CheckCircle2 className="size-4"/>{es?'Ir al dashboard':'Go to dashboard'}</a>}
      </div>}
    {error&&<p role="alert" className="text-xs text-amber-200">{error}</p>}
    {(previous||active||error||state==='failed'||(ready&&!currencies.length&&state==='ok'))&&
      <button type="button" disabled={busy} onClick={()=>void refresh()} className="btn-ghost inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs">
        <RefreshCw className="size-4" aria-hidden="true"/>{es?'Actualizar estado':'Refresh status'}
      </button>}
  </section>
}

