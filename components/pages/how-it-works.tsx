'use client'

import { OfficialText } from '@/components/official-badge'
import { Activity, Coins, Gauge, Layers3, Play, Settings, Smartphone, Wallet, Cpu, type LucideIcon } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, PageHeader, SectionHeading } from '@/components/section-heading'
import { ActivationNote, StepList } from '@/components/start-steps'
import { FinalCta } from '@/components/final-cta'
import { DashboardPreview } from '@/components/dashboard-preview'

const dashIcons = [Play, Activity, Coins, Settings]
const compareIcons = [Layers3, Gauge]

export function HowItWorksPage() {
  const { t, lang } = useLanguage()
  const p = t.pages.how
  const es = lang === 'es'

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} chapter="01" />

      <section className="relative overflow-hidden py-16 sm:py-24" aria-label={p.title}>
        <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 top-0 h-72 opacity-25" />
        <Container className="relative max-w-4xl">
          <div className="mb-8 grid gap-3 sm:grid-cols-3">
            {([
              [Smartphone, '30 s', es ? 'Registro rápido' : 'Fast registration'],
              [Wallet, '0 meses', es ? 'Sin permanencia' : 'No lock-in'],
              [Cpu, '0 equipos', es ? 'Sin hardware' : 'No hardware'],
            ] as [LucideIcon, string, string][]).map(([Icon, value, label]) => (
              <div key={label} className="surface-panel rounded-2xl p-4">
                <Icon className="size-5 text-gold" aria-hidden="true" />
                <strong className="mt-3 block font-display text-xl text-foreground">{value}</strong>
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
          <StepList details={p.details.slice(0, 3)} />
          <div className="mt-6">
            <ActivationNote />
          </div>
        </Container>
      </section>

      <section className="section-rule bg-surface/40 py-12 sm:py-16" aria-label="Purchase screenshots">
        <Container>
          <SectionHeading eyebrow="03 · Checkout" title={es ? 'Elige, paga y activa.' : 'Choose, pay and activate.'} subtitle={es ? 'La pantalla de pago muestra el importe y el método antes de confirmar.' : 'The payment screen shows the amount and method before you confirm.'} />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {(es ? ['01 · Elige potencia', '02 · Paga con NOWPayments', '03 · Revisa tu panel'] : ['01 · Choose power', '02 · Pay with NOWPayments', '03 · Review your panel']).map((label, index) => (
              <div key={label} className="aspect-[4/3] rounded-3xl border border-gold/20 bg-[linear-gradient(145deg,rgba(214,175,98,0.16),rgba(12,12,16,0.96))] p-5 shadow-xl">
                <div className="h-full rounded-2xl border border-white/10 bg-black/35 p-4">
                  <span className="font-mono text-[0.62rem] text-gold">{label}</span>
                  <div className="mt-6 space-y-2"><span className="block h-3 w-2/3 rounded bg-white/15" /><span className="block h-3 w-full rounded bg-white/10" /><span className="mt-6 block h-10 rounded-full bg-gold/70" /></div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-rule relative overflow-hidden bg-surface/40 py-16 sm:py-24">
        <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 opacity-35" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-36 top-10 size-[26rem] rounded-full bg-gold/[0.05] blur-[120px]" />
        <Container className="relative">
          <SectionHeading eyebrow="Network · Power" title={p.compareTitle} subtitle={p.compareSubtitle} />
          <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-5">
            {[p.network, p.power].map((item, i) => {
              const Icon = compareIcons[i]
              return (
                <Reveal key={item.label} delay={i * 80} className="h-full">
                  <article
                    data-spotlight
                    className={`card-premium group relative h-full overflow-hidden rounded-3xl p-7 sm:p-8 ${
                      i === 0 ? 'md:border-gold/25' : ''
                    }`}
                  >
                    <span aria-hidden="true" className="num-ghost right-5 top-4 text-[4.6rem] opacity-70">0{i + 1}</span>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-[radial-gradient(circle,rgba(214,175,98,0.15),transparent_70%)]"
                    />
                    <div className="relative flex items-center justify-between gap-3">
                      <span className="icon-tile size-12">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="eyebrow relative mt-7">{item.label}</p>
                    <h3 className="font-display relative mt-2 text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-gold-light sm:text-[1.4rem]">{item.headline}</h3>
                    <p className="relative mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]"><OfficialText>{item.text}</OfficialText></p>
                    <span aria-hidden="true" className="relative mt-6 block h-px w-full bg-gradient-to-r from-gold/30 via-white/[0.06] to-transparent" />
                  </article>
                </Reveal>
              )
            })}
          </div>
        </Container>
      </section>

      <section className="section-rule relative overflow-hidden py-16 sm:py-24">
        <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 bottom-0 h-72 opacity-25" />
        <Container className="relative">
          <SectionHeading eyebrow="Dashboard" title={p.dashboardTitle} subtitle={p.dashboardSubtitle} />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {p.dashboardItems.map((item, i) => {
              const Icon = dashIcons[i]
              return (
                <li key={item.title}>
                  <Reveal delay={i * 60} className="h-full">
                    <article data-spotlight className="card-premium group relative flex h-full gap-4 overflow-hidden rounded-3xl p-6 sm:p-7">
                      <span className="icon-tile size-11">
                        <Icon className="size-[1.15rem]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-gold/55">0{i + 1}</p>
                        <h3 className="font-display mt-1 text-base font-bold tracking-tight text-foreground transition-colors group-hover:text-gold-light sm:text-lg">{item.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground"><OfficialText>{item.text}</OfficialText></p>
                      </div>
                    </article>
                  </Reveal>
                </li>
              )
            })}
          </ul>
          <p className="mt-6 flex max-w-3xl items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm leading-relaxed text-muted-foreground">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rotate-45 bg-gold/70" />
            <OfficialText>{p.dashboardNote}</OfficialText>
          </p>
        </Container>
      </section>

      <DashboardPreview />
      <FinalCta location="how-it-works" />
    </>
  )
}
