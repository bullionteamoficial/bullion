'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2, Wallet, Copy, CheckCircle2 } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

const CURRENCIES=[
  ['btc','Bitcoin (BTC)'],['eth','Ethereum (ETH)'],['usdtbsc','USDT · BNB Smart Chain (BEP20)'],
  ['usdttrc20','USDT · TRON (TRC20)'],['usdterc20','USDT · Ethereum (ERC20)'],
] as const
type Currency=typeof CURRENCIES[number][0]
type Purchase={networks:string[];powers:number[]}|{upgrade:{kind:'network';id:string}|{kind:'power';id:number}}
type Order={id:string;networks:string[];powers:number[];price:number;renewal:number;currency:Currency;
  status:'creating'|'pending'|'review'|'expired'|'activated'|'refunded';providerStatus:string|null;
  address:string|null;amount:string|null;extraId:string|null;quoteExpiresAt:string|null;purpose:'license'|'upgrade'}
function isOpen(order:Order|null){return !!order&&['creating','pending','review'].includes(order.status)}
function amountText(value:string){return value.includes('.')?value.replace(/0+$/,'').replace(/\.$/,''):value}

export function NowPaymentsCheckout({purchase,purpose,ready,blockedByOther=false,onOpenChange,onActivated}:{
  purchase:Purchase;purpose:'license'|'upgrade';ready:boolean;blockedByOther?:boolean;
  onOpenChange?:(open:boolean)=>void;onActivated?:()=>void
}){
  const {lang}=useLanguage()
  const es=lang==='es'
  const [available,setAvailable]=useState(false)
  const [order,setOrder]=useState<Order|null>(null)
  const [expanded,setExpanded]=useState(false)
  const [currencies,setCurrencies]=useState<Currency[]>([])
  const [currency,setCurrency]=useState<Currency>('btc')
  const [accepted,setAccepted]=useState('')
  const selection=JSON.stringify([purpose,purchase,currency])
  const consent=accepted===selection
  const requestVersion=useRef(0)
  const submitting=useRef(false)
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
      if(!r.ok)return
      const data=await r.json() as {available?:boolean;currencies?:Currency[];order:Order|null}
      if(version!==requestVersion.current)return
      setAvailable(data.available===true)
      const offered=CURRENCIES.filter(([c])=>data.currencies?.includes(c)).map(([c])=>c)
      setCurrencies(offered)
      setCurrency(prev=>offered.includes(prev)?prev:offered[0]??prev)
      setOrder(prev=>{
        // A historical activated upgrade is not a new open checkout.
        if(data.order?.status==='activated'&&!prev)return null
        return data.order
      })
      if(isOpen(data.order))setExpanded(true)
    }catch{/* Preserve the existing payment instructions during interruptions. */}
  },[endpoint])
  useEffect(()=>{void refresh()},[refresh])
  useEffect(()=>{if(!available)return;const t=window.setInterval(()=>{setClock(Date.now());void refresh()},30_000);const tick=window.setInterval(()=>setClock(Date.now()),1000);return()=>{window.clearInterval(t);window.clearInterval(tick)}},[available,refresh])
  useEffect(()=>{onOpenChange?.(isOpen(order))},[order,onOpenChange])
  useEffect(()=>{if(order?.status==='activated')onActivated?.()},[order?.status,onActivated])
  if(!available)return null
  const start=async()=>{
    if(!ready||blockedByOther||busy||!consent||isOpen(order)||!currencies.includes(currency))return
    if(submitting.current)return
    submitting.current=true
    // A GET started before this POST must not hide a newly created payment.
    requestVersion.current++
    setBusy(true);setError('');setCopied('')
    try{
      const resp=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...purchase,currency,consent:'simulator-no-earnings-v1'})})
      if(!resp.ok)throw Error('not_ready')
      const data=await resp.json() as {order:Order|null}
      setOrder(data.order)
      setAccepted('')
    }catch{
      setError(es?'No se pudo confirmar la creación de la orden. No envíes fondos ni generes otra orden hasta consultar el estado.':'Order creation could not be confirmed. Do not send funds or create another order until you check its status.')
      submitting.current=false
      await refresh()
    }finally{submitting.current=false;setBusy(false)}
  }
  const copy=async(value:string,label:string)=>{try{await navigator.clipboard.writeText(value);setCopied(label)}catch{setCopied('')}}
  const active=isOpen(order)
  const payable=order?.status==='pending'&&order.providerStatus==='waiting'&&order.address&&order.amount&&!!order.quoteExpiresAt&&Date.parse(order.quoteExpiresAt)>clock
  const canCreate=!active&&order?.status!=='activated'&&!blockedByOther&&currencies.length>0
  const label=CURRENCIES.find(c=>c[0]===order?.currency)?.[1]??''
  return <section className="mt-4 rounded-xl border border-gold/25 bg-gold/[0.04] p-4" aria-label="NOWPayments">
    <button type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)} className="flex min-h-11 w-full items-center justify-between gap-2 text-left font-semibold text-gold">
      <span className="flex items-center gap-2"><Wallet className="size-4" aria-hidden="true"/>NOWPayments · {es?'Otras criptomonedas':'Other cryptocurrencies'}</span>
      <span aria-hidden="true">{expanded?'−':'+'}</span>
    </button>
    {expanded&&<div className="mt-3 space-y-3 text-sm">
      {blockedByOther&&!active&&<p className="text-muted-foreground">{es?'Ya tenés una operación de pago en curso. No generes otra.':'You already have a payment in progress. Do not create another.'}</p>}
      {canCreate&&<>
        <label className="block text-xs text-muted-foreground">{es?'Moneda y red de envío':'Payment currency and network'}
          <select value={currency} onChange={e=>setCurrency(e.currentTarget.value as Currency)} className="mt-2 block w-full rounded-lg border border-white/15 bg-black/35 p-3 text-foreground">
            {CURRENCIES.filter(([value])=>currencies.includes(value)).map(([value,name])=><option key={value} value={value}>{name}</option>)}
          </select>
        </label>
        <label className="flex items-start gap-3 text-xs leading-relaxed text-foreground">
          <input type="checkbox" checked={consent} onChange={e=>setAccepted(e.currentTarget.checked?selection:'')} className="mt-1 shrink-0"/>
          <span>{es?'Entiendo que compro una licencia de simulación de minería. Los HITS y valores mostrados no son ganancias reales ni fondos retirables.':'I understand that I am purchasing a mining simulator license. Displayed HITS and values are not actual earnings or withdrawable funds.'}</span>
        </label>
        <button type="button" onClick={()=>void start()} disabled={!ready||busy||!consent} className="btn-gold flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 py-3 font-semibold disabled:opacity-50">
          {busy&&<Loader2 className="size-4 animate-spin" aria-hidden="true"/>}{es?'Generar orden NOWPayments':'Create NOWPayments order'}
        </button>
      </>}
      {order&&<div role="status" className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-3">
        <p className="font-semibold text-foreground">{order.status==='activated'?(es?'Pago confirmado y licencia activa':'Payment confirmed and license active'):
          order.status==='expired'?(es?'Orden vencida. No envíes fondos.':'Order expired. Do not send funds.'):
          order.status==='review'||order.status==='creating'||order.providerStatus==='partially_paid'?(es?'Orden en revisión. No envíes otro pago.':'Order requires review. Do not send another payment.'):
          (es?'Esperando confirmación de NOWPayments':'Waiting for NOWPayments confirmation')}</p>
        <p className="text-xs text-muted-foreground">{order.networks.join(' · ')} · USD {order.price} · {label}</p>
        {payable&&<>
          <p className="text-xs text-muted-foreground">{es?'Importe exacto':'Exact amount'}</p>
          <p className="break-all text-lg font-bold text-gold">{amountText(order.amount!)} <span className="text-xs">{label}</span></p>
          <button type="button" onClick={()=>void copy(amountText(order.amount!),'amount')} className="btn-ghost flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs"><Copy className="size-3"/>{copied==='amount'?(es?'Copiado':'Copied'):(es?'Copiar importe':'Copy amount')}</button>
          <p className="text-xs text-muted-foreground">{es?'Dirección de pago de esta orden':'Payment address for this order'}</p>
          <p className="break-all rounded-lg border border-white/10 p-2 font-mono text-xs">{order.address}</p>
          <button type="button" onClick={()=>void copy(order.address!,'address')} className="btn-ghost flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs"><Copy className="size-3"/>{copied==='address'?(es?'Copiada':'Copied'):(es?'Copiar dirección':'Copy address')}</button>
          {order.extraId&&<><p className="text-xs text-amber-200">{es?'Memo / etiqueta obligatoria':'Required memo / tag'}: {order.extraId}</p><button type="button" onClick={()=>void copy(order.extraId!,'memo')} className="btn-ghost min-h-10 rounded-lg px-3 text-xs">{copied==='memo'?(es?'Copiado':'Copied'):(es?'Copiar etiqueta':'Copy tag')}</button></>}
          <p className="text-xs leading-relaxed text-amber-200">{es?'Enviá únicamente la moneda y red indicadas. Una red incorrecta puede provocar la pérdida del pago.':'Send only the specified currency and network. Using the wrong network can result in lost funds.'}</p>
        </>}
        {order.status==='pending'&&order.providerStatus==='waiting'&&!payable&&<p className="text-xs text-amber-200">{es?'Instrucciones no disponibles o vencidas. Actualizá el estado antes de enviar fondos.':'Payment instructions unavailable or expired. Refresh the status before sending funds.'}</p>}
        {order.status==='activated'&&<a href="/dashboard" className="inline-flex items-center gap-2 text-sm text-gold"><CheckCircle2 className="size-4"/>{es?'Ir al dashboard':'Go to dashboard'}</a>}
        <button type="button" onClick={()=>void refresh()} className="btn-ghost min-h-10 rounded-lg px-3 text-xs">{es?'Actualizar estado':'Refresh status'}</button>
      </div>}
      {error&&<p role="alert" className="text-xs text-red-300">{error}</p>}
    </div>}
  </section>
}
