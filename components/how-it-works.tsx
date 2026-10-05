'use client'

import { ArrowRight, Coins, LayoutDashboard, MousePointerClick, Wallet } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'

const walletIcons = [LayoutDashboard, Coins, MousePointerClick, Wallet]

export function HowItWorks() {
  const { t } = useLanguage()
  const h = t.how

  return (
    <section id="how-it-works" className="px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={h.eyebrow} title={h.title} subtitle={h.subtitle} />

        <ol className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {h.steps.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={(i % 3) * 90} className="card-premium relative h-full overflow-hidden rounded-2xl p-7">
                <span
                  aria-hidden="true"
                  className="font-display text-gold-gradient text-5xl font-semibold leading-none tracking-tight"
                >
                  0{i + 1}
                </span>
                <div className="gold-line my-6" />
                <h3 className="font-display text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-16">
          <div className="relative overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/[0.07] via-[#0f0e0b] to-[#0a0a0c] p-7 sm:p-10">
            <div className="mx-auto max-w-2xl text-center">
              <h3 className="font-display text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {h.wallet.title}
              </h3>
              <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
                {h.wallet.text}
              </p>
            </div>

            <ol className="mt-10 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center lg:justify-center lg:gap-3">
              {h.wallet.flow.map((label, i) => {
                const Icon = walletIcons[i]
                return (
                  <li key={label} className="flex flex-col items-center gap-3 lg:flex-row">
                    <div className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-black/30 px-5 py-4 lg:w-auto lg:min-w-48">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/[0.07]">
                        <Icon className="size-4 text-gold-light" strokeWidth={1.5} aria-hidden="true" />
                      </span>
                      <span className="font-display text-sm font-semibold text-foreground">{label}</span>
                    </div>
                    {i !== h.wallet.flow.length - 1 && (
                      <ArrowRight
                        className="size-4 shrink-0 rotate-90 text-gold/80 lg:rotate-0"
                        aria-hidden="true"
                      />
                    )}
                  </li>
                )
              })}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
