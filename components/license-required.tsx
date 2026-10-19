'use client'

import Link from 'next/link'
import { ArrowRight, Send } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import {
  AccountStatusBanner,
  ActivationSteps,
  NetworkExplorer,
  PowersStrip,
  WELCOME_COPY,
  WelcomeHero,
  type BannerAction,
  type BannerState,
  type StepState,
} from '@/components/license-welcome'
import { BullionWordmark, LanguageToggle } from '@/components/navbar'
import { OfficialText } from '@/components/official-badge'
import { RequestAccessPanel } from '@/components/request-access-panel'
import { SelectionSummary } from '@/components/selection-summary'
import { trackCta } from '@/lib/analytics'
import { buildTelegramLink, hasSelection, useSelection } from '@/lib/selection'
import type { MyAccess } from '@/lib/supabase/my-access'

const CONFIGURATOR_HREF = '/plans#configurator'

export function LicenseRequired({ email, access, notice }: { email?: string; access?: MyAccess | null; notice?: string }) {
  const { t, lang } = useLanguage()
  const { selection } = useSelection()
  const l = t.license
  const c = WELCOME_COPY[lang]

  const state: BannerState = access && access.access_state !== 'active' ? access.access_state : 'none'
  const chosen = hasSelection(selection) && selection.networks.length > 0
  const requested = state === 'pending' || state === 'approved'

  const telegram: BannerAction = {
    label: c.talk,
    href: buildTelegramLink(selection, t.config.message, email),
    external: true,
    onClick: () => trackCta('cta_telegram', 'license-required'),
  }
  const primary: BannerAction =
    state === 'pending'
      ? { label: c.viewRequest, href: '#request' }
      : { label: c.configure, href: CONFIGURATOR_HREF }

  const bannerAction: BannerAction | undefined =
    state === 'approved' || state === 'revoked'
      ? { ...telegram, label: c.statusAction[state] }
      : state === 'rejected' || state === 'expired'
        ? { label: c.statusAction[state], href: CONFIGURATOR_HREF }
        : undefined

  const stepStates: StepState[] = [
    chosen || requested ? 'done' : 'current',
    requested ? 'done' : chosen ? 'current' : 'todo',
    requested ? 'current' : 'todo',
  ]

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-white/[0.08]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" aria-label="BULLION">
            <BullionWordmark />
          </Link>
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-16 px-5 pb-32 pt-8 sm:space-y-20 sm:pb-20 sm:pt-12">
        <div className="space-y-4">
          <WelcomeHero email={email} primary={primary} telegram={telegram} />
          <AccountStatusBanner state={state} expiresAt={access?.license_expires_at} action={bannerAction} />
        </div>

        <NetworkExplorer />
        <PowersStrip />
        <ActivationSteps states={stepStates} />

        <section id="request" aria-labelledby="request-heading" className="scroll-mt-24">
          <div className="max-w-2xl">
            <p className="eyebrow">{c.requestEyebrow}</p>
            <h2 id="request-heading" className="font-display mt-3 text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
              {c.requestTitle}
            </h2>
            <p className="mt-3 text-pretty leading-relaxed text-muted-foreground"><OfficialText>{c.requestText}</OfficialText></p>
          </div>

          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-6">
              <section className="card-premium card-static rounded-2xl p-6 sm:p-7" aria-labelledby="selection-title">
                <h3 id="selection-title" className="font-display text-base font-bold text-foreground">
                  {l.selectionTitle}
                </h3>
                {chosen ? (
                  <div className="mt-4">
                    <SelectionSummary selection={selection} showNote={false} />
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">{l.selectionEmpty}</p>
                )}
                <Link
                  href={CONFIGURATOR_HREF}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-gold hover:text-gold-light"
                >
                  {chosen ? l.changeSelection : l.configure}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </section>

              <section className="rounded-2xl border border-gold/25 bg-gold/[0.04] p-6 sm:p-7" aria-labelledby="assist-title">
                <h3 id="assist-title" className="font-display text-base font-bold text-foreground">
                  {c.assistTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground"><OfficialText>{c.assistText}</OfficialText></p>
                <a
                  href={telegram.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={telegram.onClick}
                  className="btn-gold mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold sm:w-auto"
                >
                  <Send className="size-4" aria-hidden="true" />
                  <OfficialText focusable={false}>{l.telegram}</OfficialText>
                </a>
              </section>
            </div>

            <RequestAccessPanel access={access ?? null} notice={notice} email={email} />
          </div>
        </section>

        <nav aria-label="BULLION" className="flex flex-wrap gap-3">
          <Link href="/plans" className="btn-ghost rounded-full px-5 py-2.5 text-center text-sm font-medium">
            {l.plans}
          </Link>
          <Link href="/" className="btn-ghost rounded-full px-5 py-2.5 text-center text-sm font-medium">
            {l.home}
          </Link>
        </nav>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-background/90 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:hidden">
        <Link
          href={primary.href}
          className="btn-gold flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
        >
          {primary.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
