'use client'

import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { BullionWordmark } from '@/components/navbar'

const BAR_COUNT = 32
const BARS = Array.from({ length: BAR_COUNT }, (_, i) =>
  Math.round(34 + 22 * Math.abs(Math.sin(i * 0.7)) + 14 * Math.abs(Math.cos(i * 1.9))),
)

function ActivityBars() {
  return (
    <div className="flex h-36 items-end gap-1" role="img" aria-label="Demo system activity visualization">
      {BARS.map((h, i) => (
        <span
          key={i}
          className="flex-1 rounded-sm bg-gradient-to-t from-gold/10 to-gold/60"
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  )
}

export function PlatformPreview() {
  const { t } = useLanguage()
  const p = t.preview

  const stats = [
    { label: p.activeNetwork, value: 'BTC', sub: 'Bitcoin' },
    { label: p.powerLevel, value: 'x1', sub: p.powerDefault },
    { label: p.softwareStatus, value: p.running, sub: null, live: true },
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
                <BullionWordmark className="mb-8 origin-left scale-90" />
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
                      <p className="font-display mt-3 flex items-center gap-2.5 text-3xl font-semibold text-foreground">
                        {s.live && (
                          <span className="relative flex size-2.5" aria-hidden="true">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold/60" />
                            <span className="relative inline-flex size-2.5 rounded-full bg-gold" />
                          </span>
                        )}
                        {s.value}
                      </p>
                      {s.sub && <p className="mt-1 text-xs text-muted-foreground">{s.sub}</p>}
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-5 lg:col-span-2">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-base font-semibold text-foreground">{p.systemActivity}</h3>
                      <p className="font-mono text-[0.7rem] text-muted-foreground">{p.systemActivitySub}</p>
                    </div>
                    <div className="mt-4">
                      <ActivityBars />
                    </div>
                  </div>

                  <div className="flex flex-col rounded-xl border border-white/[0.07] bg-white/[0.02] p-5">
                    <h3 className="font-mono text-[0.7rem] uppercase tracking-widest text-muted-foreground">
                      {p.availableCrypto}
                    </h3>
                    <p className="font-display mt-3 text-3xl font-semibold text-foreground">
                      0.0000 <span className="text-lg text-gold">BTC</span>
                    </p>
                    <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">{p.withdrawNote}</p>
                    <button
                      type="button"
                      disabled
                      className="btn-gold mt-5 cursor-not-allowed rounded-full py-2.5 text-sm font-semibold opacity-60"
                    >
                      {p.withdraw}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-5">
                  <h3 className="font-display text-base font-semibold text-foreground">{p.recentActivity}</h3>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[420px] text-left text-sm">
                      <thead>
                        <tr className="font-mono text-[0.7rem] uppercase tracking-widest text-muted-foreground">
                          <th className="pb-3 font-normal">{p.colEvent}</th>
                          <th className="pb-3 font-normal">{p.colNetwork}</th>
                          <th className="pb-3 text-right font-normal">{p.colStatus}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.rows.map((row, i) => (
                          <tr key={i} className="border-t border-white/[0.06]">
                            <td className="py-3 text-foreground/90">{row.event}</td>
                            <td className="py-3 font-mono text-gold">{row.network}</td>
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
