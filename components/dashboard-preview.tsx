'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Activity, Check, CircleDollarSign, Pause, Play, RotateCcw, Sparkles, Zap } from 'lucide-react'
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
const BASE_BALANCE = 184.72

const DEMO_CSS = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes bullion-hit-in { 0% { opacity: 0; transform: translateY(8px) scale(.97); } 35% { opacity: 1; transform: none; box-shadow: 0 0 42px rgba(227,189,98,.28), inset 0 0 28px rgba(227,189,98,.08); } 100% { box-shadow: 0 0 0 rgba(227,189,98,0); } }
  @keyframes bullion-sweep { from { transform: translateX(-120%); } to { transform: translateX(520%); } }
  @keyframes bullion-node { 50% { opacity: 1; filter: drop-shadow(0 0 5px #e3bd62); } }
  .bullion-hit-in { animation: bullion-hit-in .85s ease-out both; }
  .bullion-sweep { animation: bullion-sweep var(--sweep-speed,4s) linear infinite; }
  .bullion-node { animation: bullion-node var(--node-speed,2s) ease-in-out infinite; }
}
`

function simulatedTime(sequence: number) {
  const seconds = 10 * 3600 + 14 * 60 + sequence * 7
  const part = (value: number) => String(value % 60).padStart(2, '0')
  return `${part(Math.floor(seconds / 3600))}:${part(Math.floor(seconds / 60))}:${part(seconds)}`
}

function buildHit(sequence: number, active: Network[], power: Power): Hit {
  const network = active[sequence % active.length]
  const amount = Number((0.34 + ((sequence * 17 + NETWORK_PHASE[network] * 10) % 61) / 100 + power * 0.055).toFixed(2))
  return { id: sequence, network, amount, time: simulatedTime(sequence) }
}

function ActivityMonitor({ active, power, sequence, running, es }: { active: Network[]; power: Power; sequence: number; running: boolean; es: boolean }) {
  const intensity = Math.min(1, 0.22 + active.length * 0.075 + power * 0.045)
  const points = Array.from({ length: 44 }, (_, index) => {
    const network = active[index % active.length]
    const phase = NETWORK_PHASE[network]
    const signal = Math.sin(index * 0.7 + sequence * 0.42 + phase) * Math.cos(index * 0.24 - sequence * 0.31)
    const y = 50 - signal * (12 + intensity * 27)
    return `${(index / 43) * 100},${y}`
  }).join(' ')
  const nodeCount = Math.min(18, 5 + active.length + Math.round(power / 1.5))

  return (
    <section className="relative overflow-hidden rounded-2xl border border-gold/20 bg-[radial-gradient(circle_at_50%_50%,rgba(214,175,98,.08),transparent_55%),#080809] p-4 sm:p-5" aria-label={es ? 'Monitor de actividad simulada' : 'Simulated activity monitor'}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-gold/70">Node activity</p>
          <p className="mt-1 text-xs text-muted-foreground">{active.length} {es ? 'redes sincronizadas' : 'networks synchronized'} · x{power}</p>
        </div>
        <span className="flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-emerald-300">
          <span className={cn('size-1.5 rounded-full bg-emerald-300', running && 'motion-safe:animate-pulse')} />
          {running ? (es ? 'En vivo' : 'Live') : es ? 'Pausado' : 'Paused'}
        </span>
      </div>

      <div className="relative mt-4 h-36 overflow-hidden rounded-xl border border-white/[0.06] bg-[linear-gradient(rgba(255,255,255,.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.025)_1px,transparent_1px)] bg-[size:28px_28px] sm:h-44">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
          <defs>
            <linearGradient id="activity-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8c6b2f" stopOpacity=".25" />
              <stop offset=".45" stopColor="#f3d78a" />
              <stop offset="1" stopColor="#b88a36" stopOpacity=".35" />
            </linearGradient>
            <linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e3bd62" stopOpacity=".18" />
              <stop offset="1" stopColor="#e3bd62" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={`0,100 ${points} 100,100`} fill="url(#activity-fill)" />
          <polyline points={points} fill="none" stroke="url(#activity-line)" strokeWidth="1.35" vectorEffect="non-scaling-stroke" />
        </svg>
        {Array.from({ length: nodeCount }, (_, index) => (
          <span
            key={`${active.join('-')}-${power}-${index}`}
            className="bullion-node absolute size-1.5 rounded-full border border-gold/80 bg-[#090909] opacity-40"
            style={{
              left: `${6 + ((index * 23 + sequence * 3) % 88)}%`,
              top: `${15 + ((index * 37 + sequence * 7) % 68)}%`,
              animationDelay: `${index * -0.13}s`,
              ['--node-speed' as string]: `${Math.max(0.55, 2.4 - power * 0.11 - active.length * 0.08)}s`,
            }}
          />
        ))}
        {running ? (
          <span className="bullion-sweep absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-gold/15 to-transparent" style={{ ['--sweep-speed' as string]: `${Math.max(1.2, 5.2 - power * 0.26 - active.length * 0.16)}s` }} />
        ) : null}
        <div className="absolute inset-x-3 bottom-2 flex justify-between font-mono text-[0.48rem] uppercase tracking-widest text-white/25">
          <span>Inbound</span><span>Hash scan</span><span>Validated</span>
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

  const delay = Math.max(560, 3900 - power * 210 - active.length * 180)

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
    ? { accumulated: 'Valor acumulado', total: 'TOTAL HITS', confirmed: 'HITS confirmados', networks: 'Redes activas', power: 'Potencia', latest: 'Último HIT', newHit: 'Nuevo HIT', recent: 'HITS recientes', start: 'Iniciar', pause: 'Pausar', reset: 'Reiniciar', simulation: 'Simulación visual', noPromise: 'Datos ilustrativos. No representan rendimiento real ni una promesa de resultados.' }
    : { accumulated: 'Accumulated value', total: 'TOTAL HITS', confirmed: 'Confirmed HITS', networks: 'Active networks', power: 'Power', latest: 'Latest HIT', newHit: 'New HIT', recent: 'Recent HITS', start: 'Start', pause: 'Pause', reset: 'Reset', simulation: 'Visual simulation', noPromise: 'Illustrative data. This is not real performance or a promise of results.' }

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
    <div ref={demoRootRef} className="overflow-hidden rounded-[1.35rem] border border-white/10 bg-[linear-gradient(160deg,#121214_0%,#070708_65%)] shadow-[0_35px_100px_-35px_rgba(214,175,98,.38)]">
      <style>{DEMO_CSS}</style>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-8 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold"><Zap className="size-4" aria-hidden="true" /></span>
          <div><p className="font-display text-xs font-black tracking-[0.2em] text-gold sm:text-sm">BULLION MINING</p><p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-muted-foreground">Public node simulator</p></div>
        </div>
        <span className="rounded-full border border-gold/30 bg-gold/[0.07] px-3 py-1 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-gold">{copy.simulation}</span>
      </header>

      <div className="flex flex-col gap-4 p-3 sm:gap-5 sm:p-5">
        <section className="grid gap-2 sm:grid-cols-[1.45fr_.8fr_.8fr]" aria-label={es ? 'Resumen simulado' : 'Simulated summary'}>
          <div className="rounded-2xl border border-gold/20 bg-[radial-gradient(circle_at_10%_0%,rgba(214,175,98,.13),transparent_55%)] p-4 sm:p-5">
            <p className="text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground">{copy.accumulated}</p>
            <p key={balance} className="mt-1 font-display text-4xl font-black tabular-nums text-gold drop-shadow-[0_0_18px_rgba(214,175,98,.25)] sm:text-5xl">${balance.toFixed(2)}</p>
            <p className="mt-2 font-mono text-[0.6rem] uppercase tracking-wider text-emerald-300">{intensity}</p>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><p className="text-[0.58rem] uppercase tracking-[0.2em] text-muted-foreground">{copy.total}</p><p className="mt-2 font-display text-3xl font-black tabular-nums text-foreground">{sequence}</p></div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><p className="text-[0.58rem] uppercase tracking-[0.2em] text-muted-foreground">{copy.confirmed}</p><p className="mt-2 font-display text-3xl font-black tabular-nums text-emerald-300">{confirmed}</p></div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
          <div className="flex flex-col gap-4">
            <fieldset className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <legend className="px-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{copy.networks}</legend>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {NETWORKS.map(network => {
                  const selected = active.includes(network)
                  return <button key={network} type="button" aria-pressed={selected} onClick={() => toggleNetwork(network)} className={cn('rounded-xl border px-2 py-2.5 font-mono text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold', selected ? 'border-gold/55 bg-gold/15 text-gold shadow-[inset_0_0_16px_rgba(214,175,98,.08)]' : 'border-white/[0.07] bg-black/20 text-white/30 hover:border-white/20 hover:text-white/60')}>{network}</button>
                })}
              </div>
            </fieldset>
            <fieldset className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <legend className="px-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{copy.power}</legend>
              <div className="grid grid-cols-5 gap-2">
                {POWERS.map(value => <button key={value} type="button" aria-pressed={power === value} onClick={() => setPower(value)} className={cn('rounded-xl border py-2.5 font-display text-sm font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold', power === value ? 'border-gold/60 bg-gold text-black shadow-[0_0_22px_rgba(214,175,98,.2)]' : 'border-white/[0.07] bg-black/20 text-white/35 hover:text-white/70')}>x{value}</button>)}
              </div>
            </fieldset>
          </div>
          <ActivityMonitor active={active} power={power} sequence={sequence} running={running} es={es} />
        </section>

        <section className="grid gap-4 lg:grid-cols-[.9fr_1.1fr]">
          <article key={latest.id} className="bullion-hit-in relative overflow-hidden rounded-2xl border border-gold/45 bg-[radial-gradient(circle_at_85%_10%,rgba(243,215,138,.17),transparent_42%),rgba(214,175,98,.055)] p-5">
            <div className="flex items-start justify-between gap-3"><div><p className="text-[0.6rem] uppercase tracking-[0.22em] text-gold/70">{copy.latest}</p><p className="mt-2 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-gold"><Sparkles className="size-4" aria-hidden="true" />{copy.newHit}</p></div><span className="rounded-full border border-gold/30 bg-black/25 px-2.5 py-1 font-mono text-xs font-bold text-gold">{latest.network}</span></div>
            <p className="mt-5 font-display text-5xl font-black tabular-nums text-gold drop-shadow-[0_0_20px_rgba(214,175,98,.34)]">+${latest.amount.toFixed(2)}</p>
            <p className="mt-2 font-mono text-xs tabular-nums text-muted-foreground">{latest.time} · HIT #{String(latest.id).padStart(5, '0')}</p>
          </article>

          <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4" aria-labelledby="recent-hits-title">
            <div className="flex items-center justify-between gap-3"><h3 id="recent-hits-title" className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-foreground"><Activity className="size-4 text-gold" aria-hidden="true" />{copy.recent}</h3><span className="font-mono text-[0.55rem] uppercase tracking-widest text-muted-foreground">{hits.length} live</span></div>
            <div className="mt-3 grid max-h-52 gap-1.5 overflow-hidden">
              {hits.map((hit, index) => <div key={hit.id} className={cn('grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg border px-3 py-2 font-mono text-xs', index === 0 ? 'border-gold/25 bg-gold/[0.07]' : 'border-white/[0.05] bg-black/20')}><span className="font-bold text-gold">{hit.network}</span><span className="text-muted-foreground">{hit.time}</span><span className="font-bold tabular-nums text-foreground">+${hit.amount.toFixed(2)}</span></div>)}
            </div>
          </section>
        </section>

        <div className="flex flex-col gap-3 border-t border-white/[0.07] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            <button type="button" onClick={() => setRunning(true)} disabled={running} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-gold/35 bg-gold/10 px-4 text-xs font-semibold text-gold transition hover:bg-gold/15 disabled:opacity-40"><Play className="size-4" aria-hidden="true" />{copy.start}</button>
            <button type="button" onClick={() => setRunning(false)} disabled={!running} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-foreground transition hover:bg-white/[0.07] disabled:opacity-40"><Pause className="size-4" aria-hidden="true" />{copy.pause}</button>
            <button type="button" onClick={reset} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-foreground transition hover:bg-white/[0.07]"><RotateCcw className="size-4" aria-hidden="true" />{copy.reset}</button>
          </div>
          <p className="max-w-md text-[0.65rem] leading-relaxed text-muted-foreground"><CircleDollarSign className="mr-1 inline size-3 text-gold" aria-hidden="true" />{copy.noPromise}</p>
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
    <section id="dashboard-demo" className="section-rule min-w-0 overflow-hidden bg-surface/40 py-12 sm:py-24" aria-labelledby="preview-title">
      <Container className="min-w-0">
        <div className="mx-auto max-w-3xl text-center" id="preview-title"><SectionHeading eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} /></div>
        <ul className="mx-auto mt-6 hidden max-w-3xl grid-cols-3 gap-4 sm:grid">
          {p.points.slice(0, 3).map(point => <li key={point} className="flex items-start gap-2 text-left text-xs leading-relaxed text-foreground/75"><Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />{point}</li>)}
        </ul>
        <Reveal><div className="mx-auto mt-7 max-w-6xl sm:mt-10"><MiningDemo es={es} /></div></Reveal>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <CtaLink href="/register" event="cta_create_account" location="dashboard-preview">{p.cta}</CtaLink>
          <CtaLink href="/plans" event="cta_plans" location="dashboard-preview" variant="ghost">{es ? 'Ver planes' : 'View plans'}</CtaLink>
        </div>
        <p className="mx-auto mt-4 max-w-3xl text-center text-xs leading-relaxed text-muted-foreground">{p.disclaimer}</p>
      </Container>
    </section>
  )
}
