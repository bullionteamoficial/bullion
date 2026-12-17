'use client'

import { OfficialText } from '@/components/official-badge'
import { Check, Clock, Info } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Container } from '@/components/section-heading'
import { Reveal } from '@/components/reveal'

export function StatusBoard() {
  const { t, lang } = useLanguage()
  const s = t.status

  const columns = [
    { key: 'live', data: s.live, icon: Check, tone: 'border-gold/40 bg-gold/10 text-gold', dot: 'bg-gold' },
    { key: 'demo', data: s.demo, icon: Info, tone: 'border-white/15 bg-white/5 text-foreground', dot: 'bg-foreground/60' },
    { key: 'soon', data: s.soon, icon: Clock, tone: 'border-white/10 bg-transparent text-muted-foreground', dot: 'bg-muted-foreground/60' },
  ] as const

  return (
    <section className="section-rule relative overflow-hidden py-16 sm:py-20" aria-labelledby="status-title">
      <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 bottom-0 h-64 opacity-20" />
      <Container className="relative">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow mb-3 inline-flex items-center gap-2.5">
              <span className="size-1.5 rounded-full bg-gold shadow-[0_0_10px_2px_rgba(214,175,98,0.5)]" />
              {lang === 'es' ? 'Disponibilidad' : 'Availability'}
            </p>
            <h2 id="status-title" className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {s.title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              <OfficialText>{s.subtitle}</OfficialText>
            </p>
          </div>
          <span className="meta-chip hidden shrink-0 sm:inline-flex">BULLION · STATUS</span>
        </div>
        <div className="mt-9 grid gap-4 lg:grid-cols-3">
          {columns.map(({ key, data, icon: Icon, tone, dot }, i) => (
            <Reveal key={key} delay={i * 60} className="h-full">
              <article
                data-spotlight
                className="surface-panel relative flex h-full flex-col overflow-hidden rounded-3xl p-6 sm:p-7"
              >
                <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
                <div className="flex items-center justify-between gap-3">
                  <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${tone}`}>
                    <Icon className="size-3.5" aria-hidden="true" />
                    {data.label}
                  </span>
                  <span aria-hidden="true" className={`size-1.5 rounded-full ${dot}`} />
                </div>
                <ul className="mt-5 space-y-3">
                  {data.items.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-foreground/85">
                      <span aria-hidden="true" className="mt-2 size-1 shrink-0 rotate-45 bg-gold/70" />
                      <span>
                        <OfficialText>{item}</OfficialText>
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
