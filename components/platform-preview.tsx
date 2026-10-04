'use client'

import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { BullionWordmark } from '@/components/navbar'

const CHART_POINTS = [38, 42, 40, 51, 47, 58, 55, 63, 60, 71, 66, 78, 74, 84]

function ActivityChart() {
  const w = 600
  const h = 180
  const step = w / (CHART_POINTS.length - 1)
  const coords = CHART_POINTS.map((v, i) => [i * step, h - (v / 100) * h] as const)
  const line = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${line} L${w},${h} L0,${h} Z`

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-44 w-full" preserveAspectRatio="none" role="img" aria-label="Demo activity chart">
      <defs>
        <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#d4ab5a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#d4ab5a" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((p) => (
        <line key={p} x1="0" x2={w} y1={h * p} y2={h * p} stroke="white" strokeOpacity="0.06" />
      ))}
      <path d={area} fill="url(#chart-fill)" />
      <path d={line} fill="none" stroke="#e3c06f" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function PlatformPreview() {
  const { t } = useLanguage()
  const p = t.preview

  const stats = [
    { label: p.portfolio, value: '$12,480.00' },
    { label: p.activeLicenses, value: '3' },
    { label: p.networks, value: '4' },
  ]

  return (
    <section className="relative isolate overflow-hidden border-y border-white/[0.07] bg-surface/50 px-5 py-24 sm:px-8 lg:py-32">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{ background: 'radial-gradient(50% 40% at 50% 100%, rgb(212 171 90 / 0.08) 0%, transparent 70%)' }}
      />
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

        <Reveal className="mt-16">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0e] shadow-[0_40px_120px_-40px_rgb(212_171_90/0.25)]">
            <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3">
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="ml-auto rounded-full border border-gold/40 px-3 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest text-gold">
                {p.demo}
              </span>
            </div>

            <div className="flex">
              <aside className="hidden w-52 shrink-0 border-r border-white/[0.07] p-5 md:block">
                <BullionWordmark className="mb-8 scale-90 origin-left" />
                <ul className="space-y-1">
                  {p.sidebar.map((item, i) => (
                    <li
                      key={item}
                      className={`rounded-md px-3 py-2 text-sm ${
                        i === 0 ? 'bg-gold/10 text-gold-light' : 'text-muted-foreground'
                      }`}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </aside>

              <div className="min-w-0 flex-1 space-y-4 p-4 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-3">
                  {stats.map((s) => (
                    <div key={s.label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-5">
                      <p className="font-mono text-[0.7rem] uppercase tracking-widest text-muted-foreground">{s.label}</p>
                      <p className="font-display mt-3 text-3xl font-semibold text-foreground">{s.value}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-base font-semibold text-foreground">{p.performance}</h3>
                    <p className="font-mono text-[0.7rem] text-muted-foreground">{p.performanceSub}</p>
                  </div>
                  <div className="mt-4">
                    <ActivityChart />
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-5">
                  <h3 className="font-display text-base font-semibold text-foreground">{p.transactions}</h3>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[460px] text-left text-sm">
                      <thead>
                        <tr className="font-mono text-[0.7rem] uppercase tracking-widest text-muted-foreground">
                          <th className="pb-3 font-normal">{p.colType}</th>
                          <th className="pb-3 font-normal">{p.colNetwork}</th>
                          <th className="pb-3 font-normal">{p.colAmount}</th>
                          <th className="pb-3 text-right font-normal">{p.colStatus}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.rows.map((row, i) => (
                          <tr key={i} className="border-t border-white/[0.06]">
                            <td className="py-3 text-foreground/90">{row.type}</td>
                            <td className="py-3 font-mono text-gold">{row.network}</td>
                            <td className="py-3 text-foreground/90">{row.amount}</td>
                            <td className="py-3 text-right text-muted-foreground">{row.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
