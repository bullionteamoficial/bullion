'use client'

import { useEffect, useMemo, useState } from 'react'
import { Activity, CheckCircle2, Pause, Play, RotateCcw, Zap } from 'lucide-react'

const NETWORKS = ['BTC', 'ETH', 'LTC', 'DOGE', 'SOL', 'XMR'] as const
const POWERS = [1, 2, 4, 8, 12] as const
const BASE_TICK_MS = 1900

type Network = (typeof NETWORKS)[number]
type Power = (typeof POWERS)[number]

export function InteractiveMiningPreview({ es }: { es: boolean }) {
  const [network, setNetwork] = useState<Network>('BTC')
  const [power, setPower] = useState<Power>(1)
  const [running, setRunning] = useState(true)
  const [ticks, setTicks] = useState(0)
  const [events, setEvents] = useState<{ id: number; network: Network; power: Power }[]>([])
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 })
    const element = document.getElementById('bullion-interactive-preview')
    if (element) observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!running || !visible || typeof document === 'undefined' || document.hidden ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const time = Math.max(300, Math.round(BASE_TICK_MS / Math.sqrt(power)))
    const interval = window.setInterval(() => {
      setTicks(v => v + 1)
      setEvents(old => [{ id: Date.now(), network, power }, ...old].slice(0, 4))
    }, time)
    return () => window.clearInterval(interval)
  }, [power, network, running, visible])

  const activity = useMemo(
    () => Array.from({ length: 23 }, (_, i) => 20 + Math.round(76 * Math.abs(Math.sin(i * 0.62 + ticks * 0.35 + NETWORKS.indexOf(network))))),
    [network, ticks],
  )

  function restart() {
    setTicks(0)
    setEvents([])
    setRunning(true)
  }

  const label = es
    ? { title: 'BULLION MINING', preview: 'VISTA INTERACTIVA · SIMULACIÓN', network: 'RED', power: 'POTENCIA', status: 'ESTADO', running: 'En ejecución', paused: 'En pausa', activity: 'ACTIVIDAD ILUSTRATIVA', recent: 'EVENTOS DE EJEMPLO', scanned: 'Ciclo de actividad', hint: 'Probá seleccionar una red y cambiar el Power. La animación responde a tus controles; no son resultados reales.', resume: 'Iniciar', pause: 'Pausar', restart: 'Reiniciar', selected: 'Seleccionado' }
    : { title: 'BULLION MINING', preview: 'INTERACTIVE VIEW · SIMULATION', network: 'NETWORK', power: 'POWER', status: 'STATUS', running: 'Running', paused: 'Paused', activity: 'ILLUSTRATIVE ACTIVITY', recent: 'SAMPLE EVENTS', scanned: 'Activity cycle', hint: 'Choose a network and change Power. This is an interactive illustration, not live results.', resume: 'Start', pause: 'Pause', restart: 'Reset', selected: 'Selected' }

  return (
    <div id="bullion-interactive-preview" className="rounded-xl border border-gold/25 bg-[linear-gradient(180deg,#161519,#09090b)] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-4">
        <div>
          <p className="flex items-center gap-2 font-mono text-sm font-bold tracking-wide text-gold"><Activity className="size-4" aria-hidden="true" />{label.title}</p>
          <p className="mt-1 font-mono text-[10px] tracking-widest text-muted-foreground">{label.preview}</p>
        </div>
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] ${running ? 'border-emerald-400/20 text-emerald-300' : 'border-white/10 text-muted-foreground'}`}>
          <span className={`size-1.5 rounded-full ${running ? 'bg-emerald-300' : 'bg-zinc-500'}`} />{running ? label.running : label.paused}
        </span>
      </div>
      <div className="mt-4 space-y-2">
        <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-muted-foreground">{label.network}</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {NETWORKS.map(n => <button type="button" key={n} onClick={() => { setNetwork(n); setEvents([]); setTicks(0) }}
            aria-pressed={n === network} aria-label={n + (n === network ? ': ' + label.selected : '')}
            className={`rounded-lg border px-2 py-2.5 font-mono text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${n === network ? 'border-gold/65 bg-gold/15 text-gold' : 'border-white/10 bg-white/[0.025] text-muted-foreground hover:border-gold/40 hover:text-foreground'}`}>{n}</button>)}
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-muted-foreground">{label.power}</p>
        <div className="grid grid-cols-5 gap-2">
          {POWERS.map(p => <button type="button" key={p} onClick={() => setPower(p)} aria-pressed={p === power}
            className={`rounded-lg border px-2 py-2.5 font-mono text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${p === power ? 'border-gold/65 bg-gold/15 text-gold' : 'border-white/10 bg-white/[0.025] text-muted-foreground hover:border-gold/40 hover:text-foreground'}`}>x{p}</button>)}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-white/[0.07] bg-black/30 px-3 py-3">
          <p className="font-mono text-[10px] tracking-wide text-muted-foreground">{label.network}</p>
          <p className="mt-1 font-display text-lg font-bold text-foreground">{network}</p>
        </div>
        <div className="rounded-lg border border-white/[0.07] bg-black/30 px-3 py-3">
          <p className="font-mono text-[10px] tracking-wide text-muted-foreground">{label.power}</p>
          <p className="mt-1 flex items-center gap-1 font-display text-lg font-bold text-gold"><Zap className="size-4" aria-hidden="true" /> x{power}</p>
        </div>
      </div>
      <div className="mt-4 rounded-lg border border-white/[0.07] bg-black/20 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[10px] font-semibold tracking-widest text-muted-foreground">{label.activity}</p>
          <p className="font-mono text-xs tabular-nums text-gold">{String(ticks).padStart(5, '0')}</p>
        </div>
        <div className="mt-3 flex h-20 items-end gap-1" aria-hidden="true">
          {activity.map((h, i) => <span key={i} className="flex-1 rounded-t-sm bg-[linear-gradient(180deg,#e0ba6d,#77592b)] transition-[height] duration-300" style={{ height: h + '%' }}/>)}
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => setRunning(v => !v)}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gold px-3 py-2.5 text-xs font-semibold text-[#1b1510] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
          {running ? <Pause className="size-4" aria-hidden="true"/> : <Play className="size-4" aria-hidden="true"/>}{running ? label.pause : label.resume}
        </button>
        <button type="button" onClick={restart}
          className="flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2.5 text-xs font-semibold text-foreground hover:border-gold/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
          <RotateCcw className="size-4" aria-hidden="true"/>{label.restart}
        </button>
      </div>
      <div className="mt-4 border-t border-white/10 pt-3">
        <p className="font-mono text-[10px] font-semibold tracking-widest text-muted-foreground">{label.recent}</p>
        <ul className="mt-2 min-h-20 space-y-1.5 font-mono text-[11px] text-foreground/75" aria-live="off">
          {events.length ? events.slice(0,3).map(e => <li key={e.id} className="flex items-center gap-2">
            <CheckCircle2 className="size-3 shrink-0 text-gold" aria-hidden="true"/>
            <span>{e.network} · x{e.power} · {label.scanned} #{String(e.id).slice(-4)}</span>
          </li>) : <li className="py-3 text-muted-foreground">{es ? 'Iniciá para visualizar actividad de ejemplo.' : 'Start to see example activity.'}</li>}
        </ul>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">{label.hint}</p>
    </div>
  )
}
