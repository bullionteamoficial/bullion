'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { Activity, Check, Pause, Play, RotateCw, Wallet } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'

type Asset = { symbol: string; base: number; phase: number; decimals: number }

const ASSETS: Asset[] = [
  { symbol: 'BTC', base: 67420, phase: 0.4, decimals: 0 },
  { symbol: 'ETH', base: 3480, phase: 1.7, decimals: 1 },
  { symbol: 'SOL', base: 168.4, phase: 3.1, decimals: 2 },
]

const TICK_MS = 1800
const SPARK_POINTS = 28
const LOG_LINES = 6
const BAR_COUNT = 36
const START_TICK = 40

const COPY = {
  en: {
    terminal: 'BULLION Terminal',
    demo: 'DEMO',
    sim: 'SIM',
    market: 'Illustrative market',
    activity: 'Simulated activity',
    note: 'Automatic visual simulation with sample values. It does not represent real activity, prices or results.',
    logs: [
      { tag: 'SCAN', text: 'Reading market data · {a}' },
      { tag: 'SIGNAL', text: 'Signal evaluated · {a} · demo parameters' },
      { tag: 'RISK', text: 'Risk limits checked' },
      { tag: 'SIM', text: 'Order simulated · {a} · no real funds' },
      { tag: 'SYNC', text: 'Session snapshot refreshed (sample)' },
      { tag: 'OK', text: 'Heartbeat OK · latency {n} ms' },
    ],
  },
  es: {
    terminal: 'Terminal BULLION',
    demo: 'DEMO',
    sim: 'SIM',
    market: 'Mercado ilustrativo',
    activity: 'Actividad simulada',
    note: 'Simulación visual automática con valores de ejemplo. No representa actividad, precios ni resultados reales.',
    logs: [
      { tag: 'SCAN', text: 'Leyendo datos de mercado · {a}' },
      { tag: 'SIGNAL', text: 'Señal evaluada · {a} · parámetros demo' },
      { tag: 'RISK', text: 'Límites de riesgo verificados' },
      { tag: 'SIM', text: 'Orden simulada · {a} · sin fondos reales' },
      { tag: 'SYNC', text: 'Instantánea de sesión actualizada (muestra)' },
      { tag: 'OK', text: 'Latido OK · latencia {n} ms' },
    ],
  },
}

const DEMO_CSS = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes bl-line-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  @keyframes bl-flash { from { color: #f2d58a; } }
  @keyframes bl-scan { from { transform: translateX(-120%); } to { transform: translateX(380%); } }
  .bl-line-in { animation: bl-line-in 0.5s ease-out both; }
  .bl-flash { animation: bl-flash 1.1s ease-out; }
  .bl-scan { animation: bl-scan 6s linear infinite; }
}
`

const priceAt = (a: Asset, k: number) =>
  a.base * (1 + 0.004 * Math.sin(k * 0.35 + a.phase) + 0.0025 * Math.sin(k * 0.91 + a.phase * 2) + 0.0012 * Math.sin(k * 2.3 + a.phase * 3))

const formatPrice = (v: number, decimals: number) => v.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')

const barHeight = (i: number, k: number) => Math.round(22 + 70 * Math.abs(Math.sin(i * 0.5 + k * 0.6) * Math.cos(i * 0.23 - k * 0.31)))

const clock = (k: number) => {
  const s = 9 * 3600 + 41 * 60 + k * 2
  const pad = (n: number) => String(n % 60).padStart(2, '0')
  return `${String(Math.floor(s / 3600) % 24).padStart(2, '0')}:${pad(Math.floor(s / 60))}:${pad(s)}`
}

function useDemoTick(target: RefObject<HTMLElement | null>) {
  const [tick, setTick] = useState(START_TICK)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = true
    let timer: ReturnType<typeof setInterval> | undefined

    const sync = () => {
      clearInterval(timer)
      timer = undefined
      if (!motion.matches && inView && !document.hidden) timer = setInterval(() => setTick((t) => t + 1), TICK_MS)
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    if (target.current) observer.observe(target.current)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    sync()

    return () => {
      clearInterval(timer)
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [target])

  return tick
}

function Sparkline({ values, id }: { values: number[]; id: string }) {
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  const points = values.map((v, i) => `${((i / (values.length - 1)) * 100).toFixed(2)},${(25 - ((v - min) / span) * 21).toFixed(2)}`)
  const line = `M${points.join(' L')}`

  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" className="h-7 w-full" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(214 175 98)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="rgb(214 175 98)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L100,28 L0,28 Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="rgb(214 175 98)" strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function DemoTerminal({ es }: { es: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const tick = useDemoTick(ref)
  const c = es ? COPY.es : COPY.en

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-xl border border-gold/25 bg-[linear-gradient(180deg,#141418,#0a0a0c)] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-4"
    >
      <style>{DEMO_CSS}</style>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wide text-gold">
          <Activity className="size-4 motion-safe:animate-pulse" />
          {c.terminal}
          <span className="rounded border border-gold/50 bg-gold/15 px-1.5 py-px text-[0.6rem] font-bold tracking-[0.2em] text-gold">{c.demo}</span>
        </span>
        <span className="font-mono text-[0.65rem] tabular-nums text-muted-foreground">
          {c.sim} {clock(tick)}
        </span>
      </div>

      <p className="mb-1.5 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground/80">{c.market}</p>
      <div className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2">
        {ASSETS.map((a) => {
          const price = priceAt(a, tick)
          const change = (price / a.base - 1) * 100
          const series = Array.from({ length: SPARK_POINTS }, (_, i) => priceAt(a, tick - SPARK_POINTS + 1 + i))
          return (
            <div key={a.symbol} className="rounded-lg border border-white/[0.07] bg-black/30 p-2 sm:p-2.5">
              <div className="flex items-center justify-between font-mono text-[0.65rem]">
                <span className="font-semibold text-foreground/90">{a.symbol}</span>
                <span className={change >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                  {change >= 0 ? '+' : ''}
                  {change.toFixed(2)}%
                </span>
              </div>
              <p key={tick} className="bl-flash mt-1 font-mono text-sm font-semibold tabular-nums text-foreground sm:text-base">
                {formatPrice(price, a.decimals)}
              </p>
              <Sparkline values={series} id={`bl-spark-${a.symbol}`} />
            </div>
          )
        })}
      </div>

      <p className="mb-1.5 mt-4 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground/80">{c.activity}</p>
      <div className="relative flex h-12 items-end gap-[3px] overflow-hidden rounded-md">
        {Array.from({ length: BAR_COUNT }, (_, i) => (
          <span
            key={i}
            className="min-w-0 flex-1 rounded-t-[2px] bg-[linear-gradient(180deg,rgba(214,175,98,0.9),rgba(214,175,98,0.25))] transition-[height] duration-[900ms] ease-in-out"
            style={{ height: `${barHeight(i, tick)}%` }}
          />
        ))}
        <span className="bl-scan pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-[linear-gradient(90deg,transparent,rgba(255,226,160,0.14),transparent)]" />
      </div>

      <ul className="mt-3 flex h-[9.5rem] w-0 min-w-full flex-col justify-end overflow-hidden font-mono text-[0.68rem] leading-6 sm:text-[0.72rem]">
        {Array.from({ length: LOG_LINES }, (_, i) => {
          const k = tick - LOG_LINES + 1 + i
          const entry = c.logs[k % c.logs.length]
          const asset = ASSETS[(k * 2 + 1) % ASSETS.length].symbol
          const text = entry.text.replace('{a}', asset).replace('{n}', String(18 + ((k * 7) % 23)))
          return (
            <li
              key={k}
              className="bl-line-in flex min-w-0 items-center gap-2 transition-opacity duration-500"
              style={{ opacity: 0.3 + 0.7 * (i / (LOG_LINES - 1)) }}
            >
              <span className="shrink-0 tabular-nums text-muted-foreground">{clock(k)}</span>
              <span className={`w-[3.4rem] shrink-0 text-center text-[0.58rem] font-bold tracking-wider ${entry.tag === 'OK' ? 'text-emerald-300' : 'text-gold'}`}>
                [{entry.tag}]
              </span>
              <span className="truncate text-foreground/80">{text}</span>
            </li>
          )
        })}
      </ul>

      <p className="mt-2 text-[0.65rem] leading-relaxed text-muted-foreground">{c.note}</p>
    </div>
  )
}

export function DashboardPreview() {
  const { t } = useLanguage()
  const p = t.preview
  const es = t.nav.language === 'Idioma'
  const controlIcons = [Play, Pause, RotateCw]

  return (
    <section className="section-rule bg-surface/40 py-10 sm:py-24" aria-labelledby="preview-title">
      <Container className="grid min-w-0 gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
        <div>
          <div id="preview-title">
            <SectionHeading eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          </div>
          <ul className="mt-4 space-y-2 sm:mt-8 sm:space-y-3">
            {p.points.map((point) => (
              <li key={point} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-5 sm:mt-8">
            <CtaLink href="/register" event="cta_create_account" location="dashboard-preview">
              {p.cta}
            </CtaLink>
          </div>
        </div>

        <Reveal>
          <figure className="min-w-0 max-w-full">
            <div
              role="img"
              aria-label={`${p.windowTitle}. DEMO. ${p.disclaimer}`}
              className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[linear-gradient(180deg,#101013,#0a0a0c)] shadow-[0_30px_80px_-30px_rgba(212,171,90,0.3)]"
            >
              <div className="flex min-w-0 items-center justify-between gap-2 border-b border-white/[0.08] px-3 py-3 sm:gap-3 sm:px-4">
                <div className="flex items-center gap-2" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-white/15" />
                  <span className="size-2.5 rounded-full bg-white/15" />
                  <span className="size-2.5 rounded-full bg-gold/60" />
                </div>
                <span className="truncate font-mono text-[0.7rem] text-muted-foreground">{p.windowTitle}</span>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest text-gold">
                  {p.badge}
                </span>
              </div>

              <div className="min-w-0 space-y-3 p-3 sm:space-y-4 sm:p-5" aria-hidden="true">
                <div className="hidden sm:block"><DemoTerminal es={es} /></div>
                <div className="rounded-xl border border-gold/25 bg-black/40 p-3 sm:hidden">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-gold">
                      <Activity className="size-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{es ? COPY.es.terminal : COPY.en.terminal}</span>
                    </span>
                    <span className="shrink-0 rounded border border-gold/40 bg-gold/10 px-2 py-1 font-mono text-[10px] text-gold">DEMO</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {ASSETS.map((asset) => (
                      <div key={asset.symbol} className="min-w-0 rounded-lg border border-white/10 bg-white/[0.03] p-2 text-center">
                        <span className="block text-xs font-semibold text-foreground">{asset.symbol}</span>
                        <span className="mt-1 block text-[10px] text-muted-foreground">SIM</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">{es ? COPY.es.note : COPY.en.note}</p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground">{p.status}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 font-medium text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    {p.running}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                  {p.metrics.map((m) => (
                    <div key={m.label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                      <p className="text-[0.7rem] uppercase tracking-wider text-muted-foreground">{m.label}</p>
                      <p className="mt-1 font-display text-lg font-bold text-foreground">{m.value}</p>
                    </div>
                  ))}
                </div>

                <div className="hidden gap-3 sm:grid sm:grid-cols-[1.4fr_1fr]">
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <p className="text-xs font-semibold text-foreground">{p.activityTitle}</p>
                    <ul className="mt-3 space-y-2.5">
                      {p.events.map((e) => (
                        <li key={e.time} className="flex gap-3 text-xs">
                          <span className="font-mono text-gold">{e.time}</span>
                          <span className="text-muted-foreground">{e.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="flex gap-2">
                      {p.controls.map((label, i) => {
                        const Icon = controlIcons[i]
                        return (
                          <span
                            key={label}
                            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2 py-2 text-[0.7rem] text-foreground/80"
                          >
                            <Icon className="size-3" />
                            {label}
                          </span>
                        )
                      })}
                    </div>
                    <div className="flex-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                      <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
                        <Wallet className="size-3.5 text-gold" />
                        {p.manualTitle}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{p.manualText}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <figcaption className="mt-2 text-[11px] leading-relaxed text-muted-foreground sm:mt-3 sm:text-xs">{p.disclaimer}</figcaption>
          </figure>
        </Reveal>
      </Container>
    </section>
  )
}
