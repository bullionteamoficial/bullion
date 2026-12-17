'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Activity, Check, Pause, Play, RotateCcw, Sparkles, Zap } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'
import { cn } from '@/lib/utils'

type Network = 'BTC' | 'ETH' | 'LTC' | 'DOGE' | 'SOL' | 'XMR'
type Power = 1 | 2 | 4 | 8 | 12
type Hit = { id: number; network: Network; amount: number; time: string }

const NETWORKS: Network[] = ['BTC', 'ETH', 'LTC', 'DOGE', 'SOL', 'XMR']
const POWERS: Power[] = [1, 2, 4, 8, 12]
const INITIAL_NETWORKS: Network[] = ['BTC', 'ETH']
const NETWORK_PHASE: Record<Network, number> = { BTC: 0.2, ETH: 1.1, LTC: 2.3, DOGE: 3.4, SOL: 4.2, XMR: 5.1 }
// Conservative sample amounts: the power selector must not imply proportional earnings.
const HIT_RANGES: Record<Power, readonly [number, number]> = {
  1: [5, 12],
  2: [6, 15],
  4: [8, 19],
  8: [10, 24],
  12: [12, 30],
}
const BASE_BALANCE = 184.72
const formatAmount = (amount: number) => amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const DEMO_CSS = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes bullion-hit-in { 0% { opacity: 0; transform: translateY(10px) scale(.94); filter: brightness(1.8); } 32% { opacity: 1; transform: none; box-shadow: 0 0 55px rgba(227,189,98,.42), inset 0 0 38px rgba(227,189,98,.12); } 100% { filter: none; box-shadow: inset 0 0 30px rgba(227,189,98,.05); } }
  @keyframes bullion-orbit { to { transform: rotate(360deg); } }
  @keyframes bullion-scan { from { left: -5%; opacity: 0; } 12%,88% { opacity: 1; } to { left: 105%; opacity: 0; } }
  @keyframes bullion-breathe { 50% { transform: scale(1.13); opacity: .55; } }
  @keyframes bullion-event { from { opacity: 0; transform: translateX(8px); } to { opacity: 1; transform: none; } }
  @keyframes bullion-signal { 45% { color: #fff2bd; text-shadow: 0 0 12px #e3bd62; } }
  @keyframes bullion-wave-flow { to { stroke-dashoffset: -64; } }
  @keyframes bullion-wave-drift { 50% { transform: translateY(5px) scaleY(.78); opacity: .32; } }
  @keyframes bullion-packet { 0% { left: -5%; opacity: 0; } 15%,80% { opacity: .9; } 100% { left: 105%; opacity: 0; } }
  @keyframes bullion-hit-badge { 50% { background: rgba(227,189,98,.2); box-shadow: 0 0 18px rgba(227,189,98,.32); } }
  .bullion-hit-in { animation: bullion-hit-in .9s cubic-bezier(.2,.8,.2,1) both; }
  .bullion-orbit { animation: bullion-orbit var(--orbit-speed,3s) linear infinite; filter: drop-shadow(0 0 4px #e3bd62); }
  .bullion-scan { animation: bullion-scan var(--scan-speed,2s) linear infinite; }
  .bullion-core-breathe { animation: bullion-breathe 2.2s ease-in-out infinite; }
  .bullion-event { animation: bullion-event .36s ease-out both; }
  .bullion-signal-flash { animation: bullion-signal .7s ease-out both; }
  .bullion-wave-primary { stroke-dasharray: 11 5 3 4; animation: bullion-wave-flow var(--wave-speed,1.6s) linear infinite; }
  .bullion-wave-secondary { stroke-dasharray: 3 8; animation: bullion-wave-flow calc(var(--wave-speed,1.6s) * 1.45) linear infinite reverse, bullion-wave-drift 1.9s ease-in-out infinite; }
  .bullion-packet { animation: bullion-packet var(--packet-speed,2s) linear infinite; }
  .bullion-hit-badge { animation: bullion-hit-badge 1.15s ease-in-out infinite; }
}
`

function simulatedTime(sequence: number) {
  const seconds = 10 * 3600 + 14 * 60 + sequence * 7
  const part = (value: number) => String(value % 60).padStart(2, '0')
  return `${part(Math.floor(seconds / 3600))}:${part(Math.floor(seconds / 60))}:${part(seconds)}`
}

function buildHit(sequence: number, active: Network[], power: Power): Hit {
  const network = active[sequence % active.length]
  const [minimum, maximum] = HIT_RANGES[power]
  const seededValue = ((sequence * 47 + Math.round(NETWORK_PHASE[network] * 31)) % 101) / 100
  const networkBoost = 1 + Math.min(0.10, (active.length - 1) * 0.02)
  const amount = Math.min(35, (minimum + (maximum - minimum) * seededValue) * networkBoost)
  return { id: sequence, network, amount: Number(amount.toFixed(2)), time: simulatedTime(sequence) }
}

function ActivityMonitor({ active, power, sequence, running, es }: { active: Network[]; power: Power; sequence: number; running: boolean; es: boolean }) {
  const powerRatio = power / 12
  const orbitDuration = Math.max(0.75, 4.4 - power * 0.25 - active.length * 0.12)
  const wavePoints = Array.from({ length: 62 }, (_, index) => {
    const network = active[index % active.length]
    const phase = NETWORK_PHASE[network]
    const carrier = Math.sin(index * (0.52 + powerRatio * 0.3) + sequence * 0.34 + phase)
    const pulse = index % Math.max(4, 12 - power) === 0 ? 1.5 : 0.45
    return `${(index / 61) * 100},${50 - carrier * pulse * (7 + powerRatio * 18)}`
  }).join(' ')
  const segmentLength = Math.max(6, 91 / active.length)
  const microEvents = Math.min(8, 2 + active.length + Math.ceil(power / 4))

  return (
    <section className="relative overflow-hidden rounded-xl border border-gold/25 bg-[radial-gradient(circle_at_28%_48%,rgba(227,189,98,.12),transparent_30%),#070708]" aria-label={es ? 'Núcleo de procesamiento en vivo' : 'Live processing core'}>
      <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className={cn('size-1.5 rounded-full bg-emerald-300 shadow-[0_0_9px_#6ee7b7]', running && 'motion-safe:animate-pulse')} />
          <p className="font-mono text-[0.58rem] font-bold uppercase tracking-[0.2em] text-emerald-300">{running ? (es ? 'Núcleo en línea' : 'Core online') : (es ? 'Núcleo pausado' : 'Core paused')}</p>
        </div>
        <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-gold/65">{active.length} {es ? 'redes' : 'networks'} · {power}x</p>
      </div>

      <div className="grid grid-cols-[7.5rem_1fr] items-center gap-2 px-3 py-2 sm:grid-cols-[8.25rem_1fr] sm:gap-4">
        <div className="relative mx-auto size-28 sm:size-32">
          <span className={cn('absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(227,189,98,.17),transparent_68%)]', running && 'bullion-core-breathe')} aria-hidden="true" />
          <svg viewBox="0 0 120 120" className="absolute inset-0 size-full -rotate-90" role="img" aria-label={`${active.length} ${es ? 'redes activas' : 'active networks'}`}>
            <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="8" />
            {active.map((network, index) => (
              <circle key={network} cx="60" cy="60" r="46" fill="none" pathLength="100" stroke="url(#core-gold)" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${segmentLength - 2} ${100 - segmentLength + 2}`} strokeDashoffset={-index * segmentLength} className="transition-all duration-500" />
            ))}
            <defs><linearGradient id="core-gold"><stop stopColor="#8f6828" /><stop offset=".52" stopColor="#f3d78a" /><stop offset="1" stopColor="#bd8d35" /></linearGradient></defs>
          </svg>
          {running ? <svg viewBox="0 0 120 120" className="bullion-orbit absolute inset-0 size-full" style={{ ['--orbit-speed' as string]: `${orbitDuration}s` }} aria-hidden="true"><circle cx="60" cy="60" r="56" fill="none" pathLength="100" stroke="#f3d78a" strokeWidth="1.5" strokeLinecap="round" strokeDasharray={`${8 + power} ${92 - power}`} /></svg> : null}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-[0.48rem] uppercase tracking-[0.2em] text-white/35">Power</span>
            <strong className="font-display text-3xl font-black leading-none text-gold drop-shadow-[0_0_12px_rgba(227,189,98,.42)]">x{power}</strong>
            <span className="mt-1 font-mono text-[0.45rem] uppercase tracking-[0.16em] text-emerald-300">Processing</span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-end justify-between gap-2">
            <div><p className="font-mono text-[0.5rem] uppercase tracking-[0.18em] text-white/35">Live signal</p><p className="mt-0.5 font-display text-sm font-black text-foreground">HASH STREAM</p></div>
            <p key={sequence} className="bullion-signal-flash font-mono text-[0.55rem] font-bold tabular-nums text-gold">EVT-{String(sequence).padStart(5, '0')}</p>
          </div>
          <div className="relative mt-2 h-16 overflow-hidden rounded-lg border border-white/[0.08] bg-[linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] bg-[size:18px_18px] shadow-[inset_0_0_24px_rgba(227,189,98,.04)]">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true" style={{ ['--wave-speed' as string]: `${Math.max(0.48, 2 - power * 0.1)}s` }}>
              <polyline className={cn(running && 'bullion-wave-secondary')} points={wavePoints} fill="none" stroke="#8f6828" strokeOpacity=".5" strokeWidth=".8" vectorEffect="non-scaling-stroke" />
              <polyline className={cn(running && 'bullion-wave-primary')} points={wavePoints} fill="none" stroke="#e3bd62" strokeWidth="1.35" vectorEffect="non-scaling-stroke" style={{ filter: 'drop-shadow(0 0 5px rgba(227,189,98,.86))' }} />
            </svg>
            {running ? <>
              <span className="bullion-scan absolute inset-y-0 w-px bg-gold shadow-[0_0_14px_4px_rgba(227,189,98,.4)]" style={{ ['--scan-speed' as string]: `${Math.max(0.62, 2.65 - power * 0.14)}s` }} />
              {Array.from({ length: Math.min(6, 2 + Math.ceil(power / 3)) }, (_, index) => <span key={index} className="bullion-packet absolute top-[var(--packet-y)] size-1 rounded-full bg-gold shadow-[0_0_7px_2px_rgba(227,189,98,.5)]" style={{ ['--packet-speed' as string]: `${Math.max(0.7, 2.6 - power * 0.12 + index * 0.13)}s`, ['--packet-y' as string]: `${16 + ((index * 23 + sequence * 7) % 66)}%`, animationDelay: `${index * -0.41}s` }} />)}
            </> : null}
          </div>
          <div className="mt-2 flex gap-1 overflow-hidden" aria-label={es ? 'Microeventos en vivo' : 'Live micro events'}>
            {Array.from({ length: microEvents }, (_, index) => <span key={`${sequence}-${index}`} className="bullion-event shrink-0 rounded border border-gold/15 bg-gold/[0.06] px-1.5 py-0.5 font-mono text-[0.43rem] uppercase tracking-wider text-gold/70" style={{ animationDelay: `${index * 70}ms` }}>{active[index % active.length]}·{(sequence + index * 7) % 99}</span>)}
          </div>
        </div>
      </div>
    </section>
  )
}

function MiningDemo({ es }: { es: boolean }) {
  const [active, setActive] = useState<Network[]>(INITIAL_NETWORKS)
  const [power, setPower] = useState<Power>(2)
  const [running, setRunning] = useState(true)
  const [sequence, setSequence] = useState(23)
  const [hits, setHits] = useState<Hit[]>(() => [buildHit(23, INITIAL_NETWORKS, 2), buildHit(22, INITIAL_NETWORKS, 2), buildHit(21, INITIAL_NETWORKS, 2)])
  const [balance, setBalance] = useState(BASE_BALANCE)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const sequenceRef = useRef(23)
  const demoRootRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  // Visitors see the first new HIT quickly, followed by a restrained power-based pace.
  const baseDelay: Record<Power, number> = { 1: 4200, 2: 3400, 4: 2700, 8: 2100, 12: 1700 }
  const steadyDelay = Math.max(1350, baseDelay[power] - (active.length - 1) * 70)
  const delay = sequence === 23 ? 850 : steadyDelay

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => setReducedMotion(motion.matches)
    syncMotion()
    motion.addEventListener('change', syncMotion)
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: 0.06 })
    if (demoRootRef.current) observer.observe(demoRootRef.current)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', syncMotion)
    }
  }, [])

  useEffect(() => {
    if (!running || active.length === 0 || !isVisible || reducedMotion || document.hidden) return
    timerRef.current = setTimeout(() => {
      const next = ++sequenceRef.current
      const hit = buildHit(next, active, power)
      setSequence(next)
      setHits(previous => [hit, ...previous].slice(0, Math.min(9, 4 + Math.ceil(power / 2))))
      setBalance(value => Number((value + hit.amount).toFixed(2)))
    }, delay)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [active, delay, power, running, sequence, isVisible, reducedMotion])

  const confirmed = Math.max(0, sequence - 3)
  const latest = hits[0]
  const copy = es
    ? { accumulated: 'Valor acumulado', total: 'TOTAL HITS', confirmed: 'HITS confirmados', networks: 'Redes activas', power: 'Potencia', latest: 'Último HIT', newHit: 'Nuevo HIT', recent: 'HITS recientes', start: 'Iniciar', pause: 'Pausar', reset: 'Reiniciar', simulation: 'Dashboard' }
    : { accumulated: 'Accumulated value', total: 'TOTAL HITS', confirmed: 'Confirmed HITS', networks: 'Active networks', power: 'Power', latest: 'Latest HIT', newHit: 'New HIT', recent: 'Recent HITS', start: 'Start', pause: 'Pause', reset: 'Reset', simulation: 'Dashboard' }

  function toggleNetwork(network: Network) {
    setActive(current => current.includes(network) ? (current.length === 1 ? current : current.filter(item => item !== network)) : [...current, network])
  }

  function reset() {
    sequenceRef.current = 23
    setRunning(false)
    setActive(INITIAL_NETWORKS)
    setPower(2)
    setSequence(23)
    setHits([buildHit(23, INITIAL_NETWORKS, 2), buildHit(22, INITIAL_NETWORKS, 2), buildHit(21, INITIAL_NETWORKS, 2)])
    setBalance(BASE_BALANCE)
  }

  const intensity = useMemo(() => es ? (power >= 8 ? 'Actividad intensa' : power >= 2 ? 'Actividad media' : 'Actividad gradual') : (power >= 8 ? 'High activity' : power >= 2 ? 'Medium activity' : 'Gradual activity'), [es, power])

  return (
    <div ref={demoRootRef} className="min-w-0 overflow-hidden rounded-[1.35rem] border border-white/10 bg-[linear-gradient(160deg,#121214_0%,#070708_65%)] shadow-[0_35px_100px_-35px_rgba(214,175,98,.38)]">
      <style>{DEMO_CSS}</style>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-8 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold"><Zap className="size-4" aria-hidden="true" /></span>
          <div><p className="font-display text-xs font-black tracking-[0.2em] text-gold sm:text-sm">BULLION MINING</p><p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-muted-foreground">Mining dashboard</p></div>
        </div>
        <span className="rounded-full border border-gold/30 bg-gold/[0.07] px-3 py-1 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-gold">{copy.simulation}</span>
      </header>

      <div className="flex flex-col gap-3 p-3 sm:p-4">
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-[1.45fr_.8fr_.8fr]" aria-label={es ? 'Resumen del dashboard' : 'Dashboard summary'}>
          <div className="col-span-2 rounded-xl border border-gold/20 bg-[radial-gradient(circle_at_10%_0%,rgba(214,175,98,.13),transparent_55%)] px-4 py-3 sm:col-span-1 sm:px-5">
            <p className="text-[0.58rem] uppercase tracking-[0.2em] text-muted-foreground">{copy.accumulated}</p>
            <div className="mt-0.5 flex items-end justify-between gap-3"><p key={balance} className="min-w-0 break-words font-display text-[clamp(1.65rem,6vw,1.875rem)] font-black tabular-nums text-gold drop-shadow-[0_0_18px_rgba(214,175,98,.25)] sm:text-4xl">${formatAmount(balance)}</p><p className="pb-1 font-mono text-[0.52rem] uppercase tracking-wider text-emerald-300">{intensity}</p></div>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"><p className="text-[0.52rem] uppercase tracking-[0.18em] text-muted-foreground">{copy.total}</p><p className="mt-1 font-display text-2xl font-black tabular-nums text-foreground">{sequence}</p></div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"><p className="text-[0.52rem] uppercase tracking-[0.18em] text-muted-foreground">{copy.confirmed}</p><p className="mt-1 font-display text-2xl font-black tabular-nums text-emerald-300">{confirmed}</p></div>
        </section>

        <section className="grid gap-3 lg:grid-cols-[.86fr_1.14fr]">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <fieldset className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
              <legend className="px-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{copy.networks}</legend>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {NETWORKS.map(network => {
                  const selected = active.includes(network)
                  return <button key={network} type="button" aria-pressed={selected} onClick={() => toggleNetwork(network)} className={cn('rounded-lg border min-h-11 px-2 py-2 font-mono text-[0.68rem] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold', selected ? 'border-gold/55 bg-gold/15 text-gold shadow-[inset_0_0_16px_rgba(214,175,98,.08)]' : 'border-white/[0.07] bg-black/20 text-white/30 hover:border-white/20 hover:text-white/60')}>{network}</button>
                })}
              </div>
            </fieldset>
            <fieldset className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
              <legend className="px-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{copy.power}</legend>
              <div className="grid grid-cols-3 gap-2 min-[380px]:grid-cols-5">
                {POWERS.map(value => <button key={value} type="button" aria-pressed={power === value} onClick={() => setPower(value)} className={cn('rounded-lg border min-h-11 py-2 font-display text-xs font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold', power === value ? 'border-gold/60 bg-gold text-black shadow-[0_0_22px_rgba(214,175,98,.2)]' : 'border-white/[0.07] bg-black/20 text-white/35 hover:text-white/70')}>x{value}</button>)}
              </div>
            </fieldset>
          </div>
          <ActivityMonitor active={active} power={power} sequence={sequence} running={running} es={es} />
        </section>

        <section className="grid gap-3 lg:grid-cols-[.82fr_1.18fr]">
          <article key={latest.id} className="bullion-hit-in relative overflow-hidden rounded-xl border border-gold/55 bg-[radial-gradient(circle_at_85%_10%,rgba(243,215,138,.23),transparent_48%),rgba(214,175,98,.07)] px-4 py-3 shadow-[inset_0_0_30px_rgba(227,189,98,.05)]">
            <div className="flex items-start justify-between gap-3"><div><p className="text-[0.6rem] uppercase tracking-[0.22em] text-gold/70">{copy.latest}</p><p className="bullion-hit-badge mt-2 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 font-mono text-[0.62rem] font-bold uppercase tracking-[0.18em] text-gold"><Sparkles className="size-3.5" aria-hidden="true" />{copy.newHit}</p></div><span className="rounded-full border border-gold/30 bg-black/25 px-2.5 py-1 font-mono text-xs font-bold text-gold">{latest.network}</span></div>
            <p className="mt-2 font-display text-[2.75rem] font-black leading-none tabular-nums text-gold drop-shadow-[0_0_26px_rgba(214,175,98,.58)] sm:text-5xl">+${formatAmount(latest.amount)}</p>
            <p className="mt-2 font-mono text-xs tabular-nums text-muted-foreground">{latest.time} · HIT #{String(latest.id).padStart(5, '0')}</p>
          </article>

          <section className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3" aria-labelledby="recent-hits-title">
            <div className="flex items-center justify-between gap-3"><h3 id="recent-hits-title" className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-foreground"><Activity className="size-4 text-gold" aria-hidden="true" />{copy.recent}</h3><span className="font-mono text-[0.55rem] uppercase tracking-widest text-muted-foreground">{hits.length} live</span></div>
            <div className="mt-2 grid max-h-36 gap-1 overflow-hidden sm:max-h-40">
              {hits.map((hit, index) => <div key={hit.id} className={cn('grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg border px-3 py-2 font-mono text-xs', index === 0 ? 'border-gold/25 bg-gold/[0.07]' : 'border-white/[0.05] bg-black/20')}><span className="font-bold text-gold">{hit.network}</span><span className="text-muted-foreground">{hit.time}</span><span className={cn('font-display font-black tabular-nums', index === 0 ? 'text-sm text-gold' : 'text-xs text-foreground')}>+${formatAmount(hit.amount)}</span></div>)}
            </div>
          </section>
        </section>

        <div className="border-t border-white/[0.07] pt-3">
          <div className="flex justify-center gap-2 sm:justify-start">
            <button type="button" onClick={() => setRunning(true)} disabled={running} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gold/35 bg-gold/10 px-4 text-xs font-semibold text-gold transition hover:bg-gold/15 disabled:opacity-40"><Play className="size-4" aria-hidden="true" />{copy.start}</button>
            <button type="button" onClick={() => setRunning(false)} disabled={!running} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-foreground transition hover:bg-white/[0.07] disabled:opacity-40"><Pause className="size-4" aria-hidden="true" />{copy.pause}</button>
            <button type="button" onClick={reset} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-foreground transition hover:bg-white/[0.07]"><RotateCcw className="size-4" aria-hidden="true" />{copy.reset}</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function DashboardPreview() {
  const { t } = useLanguage()
  const p = t.preview
  const es = t.nav.language === 'Idioma'

  return (
    <section id="dashboard-demo" className="section-rule min-w-0 scroll-mt-20 overflow-hidden bg-surface/40 py-12 sm:py-20" aria-labelledby="preview-title">
      <Container className="min-w-0">
        <div className="mx-auto max-w-3xl text-center" id="preview-title"><SectionHeading eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} /></div>
        <ul className="mx-auto mt-6 hidden max-w-3xl grid-cols-3 gap-4 sm:grid">
          {p.points.slice(0, 3).map(point => <li key={point} className="flex items-start gap-2 text-left text-xs leading-relaxed text-foreground/75"><Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />{point}</li>)}
        </ul>
        <Reveal><div className="mx-auto mt-6 max-w-6xl sm:mt-8"><MiningDemo es={es} /></div></Reveal>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <CtaLink href="/register" event="cta_create_account" location="dashboard-preview">{p.cta}</CtaLink>
          <CtaLink href="/plans" event="cta_plans" location="dashboard-preview" variant="ghost">{es ? 'Ver planes' : 'View plans'}</CtaLink>
        </div>
      </Container>
    </section>
  )
}
