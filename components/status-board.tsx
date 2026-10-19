'use client'

import { OfficialText } from '@/components/official-badge'
import { Check, Clock, FlaskConical } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Container } from '@/components/section-heading'

export function StatusBoard() {
  const { t } = useLanguage()
  const s = t.status

  const columns = [
    { key: 'live', data: s.live, icon: Check, tone: 'border-gold/40 bg-gold/10 text-gold' },
    { key: 'demo', data: s.demo, icon: FlaskConical, tone: 'border-white/20 bg-white/5 text-foreground' },
    { key: 'soon', data: s.soon, icon: Clock, tone: 'border-white/10 bg-transparent text-muted-foreground' },
  ] as const

  return (
    <section className="section-rule py-16 sm:py-20" aria-labelledby="status-title">
      <Container>
        <h2 id="status-title" className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          {s.title}
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground"><OfficialText>{s.subtitle}</OfficialText></p>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {columns.map(({ key, data, icon: Icon, tone }) => (
            <article key={key} className="card-premium rounded-2xl p-7">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${tone}`}>
                <Icon className="size-3.5" aria-hidden="true" />
                {data.label}
              </span>
              <ul className="mt-5 space-y-3">
                {data.items.map((item) => (
                  <li key={item} className="text-sm leading-relaxed text-foreground/85">
                    <OfficialText>{item}</OfficialText>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
    </section>
  )
}
