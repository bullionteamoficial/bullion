'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Activity, ArrowUpRight, CheckCircle2, Pause, Play, RotateCcw, Sparkles, Zap } from 'lucide-react'

const NETWORKS = ['BTC', 'ETH', 'LTC', 'DOGE', 'SOL', 'XMR'] as const
const POWERS = [1, 2, 4, 8, 12] as const
type Network = typeof NETWORKS[number]
type Power = typeof POWERS[number]
type Hit = { id: number; network: Network; amount: number; time: string }
const CASH = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const fmoney = (amount: number) => CASH.format(amount)
const pickAmount = (count: number, power: Power, network: Network) => {
  const seed = (count * 17 + NETWORKS.indexOf(network) * 13) % 29
  return Math.round((0.22 + seed * 0.047 + power * 0.038) * 100) / 100
}
const choiceBase = 'min-h-10 rounded-lg border px-1.5 font-mono text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold '
const activeChoice = 'border-gold/70 bg-gold/15 text-gold shadow-[inset_0_0_16px_rgba(218,176,89,.08)]'
const inactiveChoice = 'border-white/10 bg-white/[0.025] text-white/60 hover:border-gold/40 hover:text-white'

export function InteractiveMiningPreview({ es }: { es: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const sequence = useRef(0)
  const [network, setNetwork] = useState<Network>('BTC')
  const [power, setPower] = useState<Power>(1)
  const [running, setRunning] = useState(true)
  const [visible, setVisible] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [tick, setTick] = useState(0)
  const [hits, setHits] = useState<Hit[]>([])
  const [accumulated, setAccumulated] = useState(0)
  const [notice, setNotice] = useState<Hit | null>(null)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(motion.matches)
    sync()
    motion.addEventListener('change', sync)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.12 })
    if (root.current) observer.observe(root.current)
    return () => { observer.disconnect(); motion.removeEventListener('change', sync) }
  }, [])

  const addDemoHit = () => {
    const id = ++sequence.current
    const hit = { id, network, amount: pickAmount(id, power, network), time: new Date().toLocaleTimeString(es ? 'es-AR' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) }
    setTick(id)
    setHits(previous => [hit, ...previous].slice(0, 4))
    setAccumulated(previous => Math.round((previous + hit.amount) * 100) / 100)
    setNotice(hit)
  }

  useEffect(() => {
    if (!running || !visible || reducedMotion) return
    // More power increases the speed of the illustration, not real-world yield.
    const delay = Math.max(900, Math.round(3200 / Math.sqrt(power)))
    const timer = window.setInterval(() => {
      const id = ++sequence.current
      const hit = { id, network, amount: pickAmount(id, power, network), time: new Date().toLocaleTimeString(es ? 'es-AR' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) }
      setTick(id)
      setHits(previousHits => [hit, ...previousHits].slice(0, 4))
      setAccumulated(previousValue => Math.round((previousValue + hit.amount) * 100) / 100)
      setNotice(hit)
    }, delay)
    return () => window.clearInterval(timer)
  }, [running, visible, reducedMotion, power, network, es])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 1750)
    return () => window.clearTimeout(timer)
  }, [notice])

  const bars = useMemo(() => Array.from({ length: 25 }, (_, index) =>
    Math.round(17 + 78 * Math.abs(Math.sin(index * .59 + tick * .37 + NETWORKS.indexOf(network) * .7)))), [tick, network])
  const latest = hits[0] ?? null
  const words = es ? {
    preview: 'DEMO INTERACTIVA', example: 'VALORES DE EJEMPLO', mode: 'BULLION MINING', running: 'EN LÍNEA', paused: 'PAUSADO',
    accumulated: 'VALOR ACUMULADO', total: 'TOTAL HITS', confirmed: 'HITS CONFIRMADOS', network: 'REDES', power: 'POTENCIA',
    recent: 'HITS RECIENTES', latest: 'ÚLTIMO HIT', newHit: 'NUEVO HIT', verified: 'CONFIRMADO',
    start: 'Iniciar', pause: 'Pausar', reset: 'Reiniciar', activity: 'ACTIVIDAD DEL NODO', empty: 'Esperando el primer HIT',
    tooltip: 'Probá cambiar la potencia: los HITS de ejemplo aparecen más rápido.',
    foot: 'Simulación visual: los montos y HITS son ficticios y no representan saldos o rendimientos reales.',
    press: 'Generar HIT de muestra',
  } : {
    preview: 'INTERACTIVE DEMO', example: 'SAMPLE VALUES', mode: 'BULLION MINING', running: 'ONLINE', paused: 'PAUSED',
    accumulated: 'ACCUMULATED VALUE', total: 'TOTAL HITS', confirmed: 'CONFIRMED HITS', network: 'NETWORKS', power: 'POWER',
    recent: 'RECENT HITS', latest: 'LATEST HIT', newHit: 'NEW HIT', verified: 'CONFIRMED',
    start: 'Start', pause: 'Pause', reset: 'Reset', activity: 'NODE ACTIVITY', empty: 'Waiting for the first HIT',
    tooltip: 'Try changing the power: sample HITS appear faster.',
    foot: 'Visual simulation: amounts and HITS are fictional, not real balances or returns.',
    press: 'Generate a sample HIT',
  }

  function restart() {
    sequence.current = 0
    setRunning(true)
    setTick(0)
    setAccumulated(0)
    setHits([])
    setNotice(null)
  }

  return (
    <div ref={root} id="bullion-interactive-preview" className="relative min-w-0 overflow-hidden rounded-xl border border-gold/25 bg-[radial-gradient(ellipse_at_50%_0%,rgba(220,174,91,0.10),transparent_57%),linear-gradient(180deg,#151419,#09090b)] p-3 sm:p-4">
      <style>{'@keyframes preview-hit-arrive{from{opacity:0;transform:translateY(-14px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}} @keyframes preview-hit-glow{0%{opacity:.75}100%{opacity:0}} @media(prefers-reduced-motion:reduce){.preview-hit-arrive{animation:none!important}.preview-hit-glow{animation:none!important}}'}</style>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.09] pb-3">
        <div>
          <p className="flex items-center gap-2 font-display text-sm font-black tracking-[0.18em] text-gold"><Activity className="size-4" aria-hidden="true"/>{words.mode}</p>
          <p className="mt-1 font-mono text-[9px] tracking-[0.12em] text-muted-foreground">{words.preview} · {words.example}</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[.035] px-2.5 py-1">
          <span className={'size-1.5 rounded-full ' + (running ? 'bg-emerald-300' : 'bg-white/35')} aria-hidden="true"/>
          <span className="font-mono text-[10px] font-semibold text-emerald-200">{running ? words.running : words.paused}</span>
        </div>
      </div>

      <div className="relative mt-3 grid gap-2 sm:grid-cols-[1fr_.8fr]">
        <section className="relative isolate overflow-hidden rounded-xl border border-gold/25 bg-[radial-gradient(circle_at_80%_20%,rgba(218,177,92,.16),transparent_62%)] p-3.5 sm:p-4">
          {latest && !reducedMotion && <span key={latest.id} className="preview-hit-glow pointer-events-none absolute inset-0 bg-gold/15" style={{ animation: 'preview-hit-glow 1.3s ease-out both' }} aria-hidden="true"/>}
          <div className="relative flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold tracking-[.16em] text-gold/90">{words.accumulated}</p>
            <ArrowUpRight className="size-4 text-gold/70" aria-hidden="true"/>
          </div>
          <p className="relative mt-3 font-display text-[clamp(1.75rem,6.2vw,2.7rem)] font-black leading-none tracking-tight tabular-nums text-[#f2d38a]">
            {fmoney(accumulated)}
          </p>
          <p className="relative mt-2 text-[10px] text-muted-foreground">{words.example}</p>
        </section>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
          <div className="rounded-xl border border-white/10 bg-white/[.025] p-3">
            <p className="text-[9px] font-semibold tracking-[.14em] text-muted-foreground">{words.total}</p>
            <p className="mt-1 font-display text-[23px] font-black tabular-nums text-foreground">{tick}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[.025] p-3">
            <p className="text-[9px] font-semibold tracking-[.14em] text-muted-foreground">{words.confirmed}</p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-[23px] font-black tabular-nums text-emerald-300"><CheckCircle2 className="size-4" aria-hidden="true"/>{tick}</p>
          </div>
        </div>
      </div>

      <div className="relative mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-gold/20 bg-black/25 p-3">
        <div className="min-w-0">
          <p className="mb-1 text-[9px] font-bold tracking-[.14em] text-muted-foreground">{words.latest}</p>
          {latest ? <div key={latest.id} className={'min-w-0 ' + (!reducedMotion ? 'preview-hit-arrive' : '')} style={!reducedMotion ? {animation:'preview-hit-arrive .48s cubic-bezier(.2,.8,.2,1) both'} : undefined}>
            <p className="font-display text-[clamp(1.45rem,4vw,2.05rem)] font-black tracking-tight tabular-nums text-[#f4d589]">{fmoney(latest.amount)}</p>
            <p className="mt-1 truncate font-mono text-[10px] text-muted-foreground">{latest.network} · x{power} · {latest.time}</p>
          </div> : <p className="mt-2 text-xs text-white/55">{words.empty}</p>}
        </div>
        <div className="flex flex-col items-end gap-2">
          {notice && <span key={notice.id} className="preview-hit-arrive flex items-center gap-1 rounded-full border border-gold/45 bg-gold/15 px-2.5 py-1 text-[10px] font-bold text-gold" style={!reducedMotion ? {animation:'preview-hit-arrive .45s both'} : undefined}><Sparkles className="size-3" aria-hidden="true"/>{words.newHit}</span>}
          <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] font-bold tracking-[.12em] text-emerald-300">{words.verified}</span>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] font-semibold tracking-[.14em] text-muted-foreground">{words.network}</p>
          <span className="font-mono text-[10px] text-gold">{network}</span>
        </div>
        <div className="grid grid-cols-6 gap-1">
          {NETWORKS.map(n => <button type="button" key={n} aria-pressed={network===n} onClick={() => setNetwork(n)} className={choiceBase + (network===n ? activeChoice : inactiveChoice)}>{n}</button>)}
        </div>
        <div className="flex items-center justify-between pt-1">
          <p className="font-mono text-[10px] font-semibold tracking-[.14em] text-muted-foreground">{words.power}</p>
          <span className="flex items-center gap-1 font-mono text-[10px] font-semibold text-gold"><Zap className="size-3" aria-hidden="true"/>x{power}</span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {POWERS.map(p => <button type="button" key={p} aria-pressed={power===p} onClick={() => setPower(p)} className={choiceBase + (power===p ? activeChoice : inactiveChoice)}>x{p}</button>)}
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-white/[.08] bg-black/20 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold tracking-[.12em] text-muted-foreground">{words.activity}</span>
          <span className="font-mono text-[10px] text-gold">{String(tick).padStart(4, '0')}</span>
        </div>
        <div className="mt-3 flex h-12 items-end gap-[3px]" aria-hidden="true">
          {bars.map((height, index) => <span key={index} className="min-w-0 flex-1 rounded-t-sm bg-[linear-gradient(180deg,#e3c079,#775626)] transition-[height] duration-700" style={{height:height+'%'}}/>)}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setRunning(previous => !previous)} className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-gold px-3 text-xs font-bold text-[#1b1510] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
          {running ? <Pause className="size-4" aria-hidden="true"/> : <Play className="size-4" aria-hidden="true"/>}{running ? words.pause : words.start}
        </button>
        <button type="button" onClick={restart} className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-medium text-foreground hover:border-gold/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
          <RotateCcw className="size-4" aria-hidden="true"/>{words.reset}
        </button>
        {reducedMotion && <button type="button" onClick={addDemoHit} className="min-h-10 rounded-lg border border-gold/35 px-3 text-xs font-medium text-gold">{words.press}</button>}
      </div>

      <div className="mt-3 border-t border-white/10 pt-3">
        <p className="font-mono text-[10px] font-bold tracking-[.13em] text-muted-foreground">{words.recent}</p>
        <ul className="mt-2 space-y-1.5" aria-label={words.recent}>
          {hits.length ? hits.slice(0,3).map(hit => <li key={hit.id} className="flex items-center justify-between gap-2 rounded-md bg-white/[.025] px-2.5 py-2 font-mono text-[11px] text-white/85">
            <span className="flex min-w-0 items-center gap-2"><CheckCircle2 className="size-3.5 shrink-0 text-emerald-300" aria-hidden="true"/><span className="truncate">{hit.network} · HIT #{String(hit.id).padStart(3,'0')}</span></span>
            <span className="shrink-0 font-semibold tabular-nums text-gold">{fmoney(hit.amount)}</span>
          </li>) : <li className="py-2 text-xs text-muted-foreground">{words.empty}</li>}
        </ul>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-white/45">{words.foot}</p>
    </div>
  )
}
