'use client'

import { Activity, Check, Pause, Play, RotateCw, Wallet } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'

export function DashboardPreview() {
  const { t } = useLanguage()
  const p = t.preview
  const controlIcons = [Play, Pause, RotateCw]

  return (
    <section className="section-rule bg-surface/40 py-20 sm:py-24" aria-labelledby="preview-title">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
        <div>
          <div id="preview-title">
            <SectionHeading eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          </div>
          <ul className="mt-8 space-y-3">
            {p.points.map((point) => (
              <li key={point} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <CtaLink href="/register" event="cta_create_account" location="dashboard-preview">
              {p.cta}
            </CtaLink>
          </div>
        </div>

        <Reveal>
          <figure>
            <div
              role="img"
              aria-label={`${p.windowTitle}. ${p.disclaimer}`}
              className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0b0b0e] shadow-[0_30px_80px_-30px_rgba(212,171,90,0.25)]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3">
                <div className="flex items-center gap-2" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-white/15" />
                  <span className="size-2.5 rounded-full bg-white/15" />
                  <span className="size-2.5 rounded-full bg-white/15" />
                </div>
                <span className="truncate font-mono text-[0.7rem] text-muted-foreground">{p.windowTitle}</span>
                <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest text-gold">
                  {p.badge}
                </span>
              </div>

              <div className="space-y-4 p-4 sm:p-5" aria-hidden="true">
                <div className="rounded-xl border border-gold/20 bg-gold/[0.04] p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-gold"><Activity className="size-4 motion-safe:animate-pulse" />{t.nav.language === 'Idioma' ? 'Actividad del software · DEMO' : 'Software activity · DEMO'}</span>
                    <span className="font-mono text-[0.65rem] text-muted-foreground">BTC · ETH · SOL</span>
                  </div>
                  <div className="flex h-12 items-end gap-1 overflow-hidden">
                    {Array.from({ length: 36 }, (_, i) => (
                      <span key={i} className="min-w-0 flex-1 origin-bottom rounded-t-sm bg-gold/70 motion-safe:animate-pulse" style={{ height: `${18 + ((i * 37 + 11) % 78)}%`, animationDelay: `${(i % 11) * 130}ms`, animationDuration: `${850 + (i % 7) * 180}ms` }} />
                    ))}
                  </div>
                  <p className="mt-3 text-[0.65rem] text-muted-foreground">{t.nav.language === 'Idioma' ? 'Simulación visual automática. No representa actividad ni resultados reales.' : 'Automatic visual simulation. Does not represent actual activity or results.'}</p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground">{p.status}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 font-medium text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    {p.running}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {p.metrics.map((m) => (
                    <div key={m.label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                      <p className="text-[0.7rem] uppercase tracking-wider text-muted-foreground">{m.label}</p>
                      <p className="mt-1 font-display text-lg font-bold text-foreground">{m.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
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
            <figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground">{p.disclaimer}</figcaption>
          </figure>
        </Reveal>
      </Container>
    </section>
  )
}
