'use client'

import Link from 'next/link'
import { Check, Clock, Send } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { BullionWordmark, LanguageToggle } from '@/components/navbar'
import { RequestAccessPanel } from '@/components/request-access-panel'
import { SelectionSummary } from '@/components/selection-summary'
import { trackCta } from '@/lib/analytics'
import { buildTelegramLink, hasSelection, useSelection } from '@/lib/selection'
import type { MyAccess } from '@/lib/supabase/my-access'

const STATE_LABELS = {
  en: { pending: 'Request under review', approved: 'Approved, awaiting activation', rejected: 'Request not approved', expired: 'License expired', revoked: 'License revoked' },
  es: { pending: 'Solicitud en revisión', approved: 'Aprobado, pendiente de activación', rejected: 'Solicitud no aprobada', expired: 'Licencia vencida', revoked: 'Licencia revocada' },
} as const

export function LicenseRequired({ email, access, notice }: { email?: string; access?: MyAccess | null; notice?: string }) {
  const { t, lang } = useLanguage()
  const { selection } = useSelection()
  const l = t.license
  const chosen = hasSelection(selection) && selection.networks.length > 0
  const stateLabels: Record<string, string> = STATE_LABELS[lang]
  const statusText = (access && stateLabels[access.access_state]) || l.statusPending

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-white/[0.08]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Link href="/" aria-label="BULLION">
            <BullionWordmark />
          </Link>
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
        <p className="eyebrow">{l.eyebrow}</p>
        <h1 className="font-display mt-3 text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">{l.title}</h1>
        <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">{l.text}</p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section aria-labelledby="next-steps" className="card-premium rounded-2xl p-7">
            <h2 id="next-steps" className="font-display text-lg font-bold text-foreground">
              {l.stepsTitle}
            </h2>
            <ol className="mt-6 space-y-5">
              {l.steps.map((step, i) => {
                const done = i === 0
                const current = i === 1
                return (
                  <li key={step.title} className="flex gap-4">
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                        done
                          ? 'border-gold bg-gold text-background'
                          : current
                            ? 'border-gold/60 bg-gold/10 text-gold'
                            : 'border-white/15 text-muted-foreground'
                      }`}
                    >
                      {done ? <Check className="size-4" aria-hidden="true" /> : i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {step.title}
                        <span className="sr-only"> — {done ? l.done : current ? l.next : ''}</span>
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>

          <aside className="space-y-6">
            <section className="card-premium rounded-2xl p-7">
              <div className="flex items-center gap-3">
                <Clock className="size-5 text-gold" aria-hidden="true" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{l.statusLabel}</p>
                  <p className="font-display text-base font-bold text-foreground">{statusText}</p>
                </div>
              </div>
              {email ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  {l.signedInAs} <span className="break-all font-medium text-foreground">{email}</span>
                </p>
              ) : null}
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{l.statusNote}</p>
            </section>

            <section className="card-premium rounded-2xl p-7">
              <h2 className="font-display text-base font-bold text-foreground">{l.selectionTitle}</h2>
              {chosen ? (
                <div className="mt-4">
                  <SelectionSummary selection={selection} showNote={false} />
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">{l.selectionEmpty}</p>
              )}
              <Link
                href="/plans#configurator"
                className="mt-4 inline-block text-sm font-medium text-gold hover:text-gold-light"
              >
                {chosen ? l.changeSelection : l.configure} <span aria-hidden="true">→</span>
              </Link>
            </section>

            <RequestAccessPanel access={access ?? null} notice={notice} />

            <div className="flex flex-col gap-3">
              <a
                href={buildTelegramLink(selection, t.config.message, email)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCta('cta_telegram', 'license-required')}
                className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <Send className="size-4" aria-hidden="true" />
                {l.telegram}
              </a>
              <div className="flex gap-3">
                <Link href="/plans" className="btn-ghost flex-1 rounded-full px-4 py-3 text-center text-sm font-medium">
                  {l.plans}
                </Link>
                <Link href="/" className="btn-ghost flex-1 rounded-full px-4 py-3 text-center text-sm font-medium">
                  {l.home}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
