'use client'

import type { ComponentType, ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, CalendarX, Check, CircleCheck, CircleX, Clock, Inbox, KeyRound, Send, ShieldOff, SlidersHorizontal } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { OfficialText } from '@/components/official-badge'
import { MULTI_CHAIN_PRICE, NETWORKS, PLAN_PRICE, POWER_MULTIPLIERS, POWER_X2_PRICE } from '@/lib/content'
import { useSelection } from '@/lib/selection'
import type { AccessState } from '@/lib/control-center-shared'

export type StepState = 'done' | 'current' | 'todo'
export type BannerState = Exclude<AccessState, 'active'>
export type BannerAction = { label: string; href: string; external?: boolean; onClick?: () => void }

export const WELCOME_COPY = {
  en: {
    accountLabel: 'Registered account',
    title: 'Your BULLION account is ready.',
    subtitle: 'Choose your Networks, purchase an available license and access the digital mining software from your Dashboard.',
    configure: 'Choose my license',
    viewRequest: 'View my quote request',
    talk: 'Get optional support',
    networksEyebrow: 'Networks',
    networksTitle: 'Six networks, one platform',
    networksText: 'Each individual license covers one network with Power x1 included. Pick the ones you need, or take them all with Multi-Chain.',
    perMonth: '/ month',
    selected: 'Selected',
    multiTitle: 'Multi-Chain',
    multiText: 'All six networks under a single monthly license.',
    multiSaving: 'Saves USD {saving} a month versus six individual licenses (USD {full}).',
    powersEyebrow: 'Powers',
    powersTitle: 'Scale your power when you need it',
    powersText: 'Every license starts with Power x1. Add more power as your operation grows.',
    included: 'Included',
    addon: 'Optional add-on',
    onRequest: 'On request',
    legendIncluded: 'Power x1 is included in every license.',
    legendAddon: 'Power x2 is available on one Network for USD {price} / month.',
    legendRequest: 'Powers x4, x8 and x12, and x2 on other combinations, are quoted on request.',
    stepsEyebrow: 'Activation',
    stepsTitle: 'Activate in three steps',
    stepDone: 'Done',
    stepCurrent: 'Next',
    steps: [
      { title: 'Configure your license', text: 'Choose your networks and powers.' },
      { title: 'Pay with NOWPayments', text: 'Create your order and send the exact amount shown.' },
      { title: 'Access your dashboard', text: 'Your eligible license activates automatically after valid payment verification.' },
    ],
    requestEyebrow: 'Purchase',
    requestTitle: 'Choose and purchase your license',
    requestText: 'Buy fixed-price configurations directly. Ask support for a quote only when no public price is shown.',
    assistTitle: 'Optional assistance',
    assistText: 'Questions about networks, Powers or payment? BullionTeam can help on WhatsApp or Telegram.',
    status: {
      none: { title: 'No active license', text: 'Choose a fixed-price license and pay with NOWPayments, or ask for a quote when no public price is shown.' },
      pending: { title: 'Quote request received', text: 'BullionTeam is reviewing your quoted configuration. You do not need to send it again.' },
      approved: { title: 'Quote approved, purchase pending', text: 'Review the approved configuration and follow the payment instructions provided for this quoted purchase.' },
      rejected: { title: 'Quote not approved', text: 'You can adjust your selection and send a new quote request.' },
      expired: { title: 'License expired', text: 'Your license is no longer active. Choose an available renewal or ask support if you need a quote.' },
      revoked: { title: 'License revoked', text: 'Access for this license was revoked. Contact BullionTeam to review your case.' },
    },
    expiredOn: 'Expired on',
    statusAction: { approved: 'Review purchase', rejected: 'Adjust my quote', expired: 'Renew my license', revoked: 'Contact BullionTeam' },
  },
  es: {
    accountLabel: 'Cuenta registrada',
    title: 'Tu cuenta BULLION está lista.',
    subtitle: 'Elegí tus Redes, comprá una licencia disponible y accedé al software de minería digital desde tu Dashboard.',
    configure: 'Elegir mi licencia',
    viewRequest: 'Ver mi solicitud de cotización',
    talk: 'Obtener soporte opcional',
    networksEyebrow: 'Redes',
    networksTitle: 'Seis redes, una sola plataforma',
    networksText: 'Cada licencia individual cubre una red con Power x1 incluido. Elegí las que necesitás o tomá todas con Multi-Chain.',
    perMonth: '/ mes',
    selected: 'Seleccionada',
    multiTitle: 'Multi-Chain',
    multiText: 'Las seis redes bajo una única licencia mensual.',
    multiSaving: 'Ahorrás USD {saving} al mes frente a seis licencias individuales (USD {full}).',
    powersEyebrow: 'Powers',
    powersTitle: 'Escalá tu potencia cuando la necesites',
    powersText: 'Toda licencia parte con Power x1. Sumá más potencia a medida que crece tu operación.',
    included: 'Incluido',
    addon: 'Adicional',
    onRequest: 'A consulta',
    legendIncluded: 'Power x1 está incluido en toda licencia.',
    legendAddon: 'Power x2 está disponible en una Red por USD {price} / mes.',
    legendRequest: 'Los Powers x4, x8 y x12, y x2 en otras combinaciones, se cotizan a pedido.',
    stepsEyebrow: 'Activación',
    stepsTitle: 'Activá tu licencia en tres pasos',
    stepDone: 'Hecho',
    stepCurrent: 'Siguiente',
    steps: [
      { title: 'Configurá tu licencia', text: 'Elegí tus redes y potencias.' },
      { title: 'Pagá con NOWPayments', text: 'Creá tu orden y enviá el importe exacto indicado.' },
      { title: 'Accedé a tu dashboard', text: 'Tu licencia disponible se activa automáticamente tras verificar válidamente el pago.' },
    ],
    requestEyebrow: 'Compra',
    requestTitle: 'Elegí y comprá tu licencia',
    requestText: 'Comprá directamente las configuraciones con precio público. Pedí una cotización solo cuando no se muestre un precio.',
    assistTitle: 'Asistencia opcional',
    assistText: '¿Dudas sobre redes, Powers o pago? BullionTeam puede ayudarte por WhatsApp o Telegram.',
    status: {
      none: { title: 'Sin licencia activa', text: 'Elegí una licencia con precio público y pagá con NOWPayments, o pedí una cotización cuando no se muestre un precio.' },
      pending: { title: 'Solicitud de cotización recibida', text: 'BullionTeam está revisando la configuración a cotizar. No necesitás enviarla de nuevo.' },
      approved: { title: 'Cotización aprobada, compra pendiente', text: 'Revisá la configuración aprobada y seguí las instrucciones de pago indicadas para esta compra cotizada.' },
      rejected: { title: 'Cotización no aprobada', text: 'Podés ajustar tu selección y enviar una nueva solicitud de cotización.' },
      expired: { title: 'Licencia vencida', text: 'Tu licencia ya no está activa. Elegí una renovación disponible o consultá a soporte si necesitás cotización.' },
      revoked: { title: 'Licencia revocada', text: 'El acceso de esta licencia fue revocado. Contactá a BullionTeam para revisar tu caso.' },
    },
    expiredOn: 'Venció el',
    statusAction: { approved: 'Revisar compra', rejected: 'Ajustar cotización', expired: 'Renovar mi licencia', revoked: 'Contactar a BullionTeam' },
  },
} as const

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))

function SectionHead({ id, eyebrow, title, text }: { id: string; eyebrow: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="font-display mt-3 text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
        {title}
      </h2>
      {text ? <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">{text}</p> : null}
    </div>
  )
}

function ActionLink({ action, className, children }: { action: BannerAction; className: string; children: ReactNode }) {
  if (action.external) {
    return (
      <a href={action.href} target="_blank" rel="noopener noreferrer" onClick={action.onClick} className={className}>
        {children}
      </a>
    )
  }
  return (
    <Link href={action.href} onClick={action.onClick} className={className}>
      {children}
    </Link>
  )
}

function NetworkOrbit() {
  const { selection } = useSelection()
  const isMulti = selection.networks.includes('MULTI')

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto hidden aspect-square w-full max-w-[280px] [--r:108px] md:block lg:max-w-[320px] lg:[--r:126px]"
    >
      <div className="absolute inset-[6%] rounded-full border border-gold/15" />
      <div className="absolute inset-[27%] rounded-full border border-gold/25" />
      <div className="absolute inset-[34%] rounded-full bg-gold/10 blur-2xl motion-safe:animate-pulse" />
      <div className="absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold/40 bg-background shadow-[0_0_50px_-12px_rgb(214_175_98/0.6)]">
        <span
          className="block h-6 w-9 [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]"
          style={{ backgroundImage: 'linear-gradient(135deg, #f4e1a8 0%, #d6af62 50%, #8c6d2c 100%)' }}
        />
      </div>
      {NETWORKS.map((n, i) => {
        const angle = i * 60
        const on = isMulti || selection.networks.includes(n.symbol)
        return (
          <span
            key={n.symbol}
            className={`absolute left-1/2 top-1/2 flex size-11 items-center justify-center rounded-full border font-display text-base font-bold transition-colors ${
              on ? 'border-gold/70 bg-gold/15' : 'border-white/10 bg-surface'
            }`}
            style={{
              color: `rgb(${n.tint})`,
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(calc(var(--r) * -1)) rotate(${-angle}deg)`,
            }}
          >
            {n.glyph}
          </span>
        )
      })}
    </div>
  )
}

export function WelcomeHero({
  email,
  primary,
  telegram,
}: {
  email?: string
  primary: BannerAction
  telegram: BannerAction
}) {
  const { lang } = useLanguage()
  const c = WELCOME_COPY[lang]

  return (
    <section aria-labelledby="welcome-title" className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_0%,rgb(214_175_98/0.16),transparent_70%),radial-gradient(45%_55%_at_0%_100%,rgb(214_175_98/0.07),transparent_70%)]"
      />
      <div aria-hidden="true" className="gold-line absolute inset-x-8 top-0" />
      <div className="relative grid items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          {email ? (
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-muted-foreground">
              <span className="size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
              <span className="shrink-0">{c.accountLabel}</span>
              <span className="truncate font-medium text-foreground">{email}</span>
            </p>
          ) : null}
          <h1
            id="welcome-title"
            className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.05] text-foreground sm:text-5xl"
          >
            {c.title}
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"><OfficialText>{c.subtitle}</OfficialText></p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ActionLink
              action={primary}
              className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
            >
              {primary.label}
              <ArrowRight className="size-4" aria-hidden="true" />
            </ActionLink>
            <ActionLink
              action={telegram}
              className="btn-ghost inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium text-foreground"
            >
              <Send className="size-4 text-gold" aria-hidden="true" />
              <OfficialText focusable={false}>{telegram.label}</OfficialText>
            </ActionLink>
          </div>
        </div>
        <NetworkOrbit />
      </div>
    </section>
  )
}

const BANNER_STYLES: Record<BannerState, { icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>; box: string; iconColor: string }> = {
  none: { icon: Inbox, box: 'border-white/10 bg-white/[0.03]', iconColor: 'text-muted-foreground' },
  pending: { icon: Clock, box: 'border-gold/40 bg-gold/[0.07]', iconColor: 'text-gold' },
  approved: { icon: CircleCheck, box: 'border-emerald-400/30 bg-emerald-400/[0.06]', iconColor: 'text-emerald-300' },
  rejected: { icon: CircleX, box: 'border-red-400/30 bg-red-400/[0.06]', iconColor: 'text-red-300' },
  expired: { icon: CalendarX, box: 'border-amber-400/30 bg-amber-400/[0.06]', iconColor: 'text-amber-300' },
  revoked: { icon: ShieldOff, box: 'border-red-400/30 bg-red-400/[0.06]', iconColor: 'text-red-300' },
}

export function AccountStatusBanner({
  state,
  expiresAt,
  action,
}: {
  state: BannerState
  expiresAt?: string | null
  action?: BannerAction
}) {
  const { lang } = useLanguage()
  const c = WELCOME_COPY[lang]
  const style = BANNER_STYLES[state]
  const Icon = style.icon
  const copy = c.status[state]
  const date =
    state === 'expired' && expiresAt
      ? new Date(expiresAt).toLocaleDateString(lang === 'es' ? 'es' : 'en', { dateStyle: 'medium', timeZone: 'UTC' })
      : null

  return (
    <div
      role="status"
      className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${style.box}`}
    >
      <div className="flex items-start gap-4">
        <Icon className={`mt-0.5 size-6 shrink-0 ${style.iconColor}`} aria-hidden={true} />
        <div>
          <p className="font-display text-base font-bold text-foreground">{copy.title}</p>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
            <OfficialText>{copy.text}</OfficialText>
            {date ? ` ${c.expiredOn} ${date}.` : ''}
          </p>
        </div>
      </div>
      {action ? (
        <ActionLink
          action={action}
          className="btn-ghost inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-foreground"
        >
          {action.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </ActionLink>
      ) : null}
    </div>
  )
}

export function NetworkExplorer() {
  const { lang } = useLanguage()
  const { selection } = useSelection()
  const c = WELCOME_COPY[lang]
  const isMulti = selection.networks.includes('MULTI')
  const fullPrice = NETWORKS.length * PLAN_PRICE
  const saving = fullPrice - MULTI_CHAIN_PRICE

  return (
    <section aria-labelledby="networks-title">
      <SectionHead id="networks-title" eyebrow={c.networksEyebrow} title={c.networksTitle} text={c.networksText} />
      <ul className="mt-8 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3">
        {NETWORKS.map((n) => {
          const on = isMulti || selection.networks.includes(n.symbol)
          return (
            <li
              key={n.symbol}
              className={`flex items-center gap-3 rounded-2xl border p-4 transition-colors ${
                on ? 'border-gold/50 bg-gold/[0.06]' : 'border-white/[0.07] bg-surface hover:border-gold/30'
              }`}
            >
              <span
                aria-hidden="true"
                className="font-display flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold"
                style={{ color: `rgb(${n.tint})`, backgroundColor: `rgb(${n.tint} / 0.14)` }}
              >
                {n.glyph}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{n.name}</p>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                  {n.symbol} · ${PLAN_PRICE} {c.perMonth}
                </p>
              </div>
              {on ? (
                <>
                  <Check className="ml-auto size-4 shrink-0 text-gold" aria-hidden="true" />
                  <span className="sr-only">{c.selected}</span>
                </>
              ) : null}
            </li>
          )
        })}
      </ul>

      <div
        className={`mt-3 flex flex-col gap-5 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${
          isMulti ? 'border-gold/70' : 'border-gold/35'
        } bg-[linear-gradient(120deg,rgb(214_175_98/0.13),rgb(214_175_98/0.03)_55%,transparent)]`}
      >
        <div>
          <p className="font-display text-lg font-extrabold text-foreground">
            {c.multiTitle}
            {isMulti ? <span className="sr-only"> — {c.selected}</span> : null}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{c.multiText}</p>
          <p className="mt-3 font-mono text-xs tracking-wider text-gold/80">{NETWORKS.map((n) => n.symbol).join(' · ')}</p>
        </div>
        <div className="sm:text-right">
          <p className="font-display text-3xl font-extrabold text-foreground">
            ${MULTI_CHAIN_PRICE}
            <span className="ml-1 text-sm font-medium text-muted-foreground">{c.perMonth}</span>
          </p>
          <p className="mt-1 max-w-[16rem] text-xs leading-relaxed text-muted-foreground sm:ml-auto">
            {fill(c.multiSaving, { saving, full: fullPrice })}
          </p>
        </div>
      </div>
    </section>
  )
}

const POWER_LEVELS = ['x1', ...POWER_MULTIPLIERS] as const
const POWER_BAR_HEIGHTS = ['h-12', 'h-[4.5rem]', 'h-24', 'h-32', 'h-40'] as const

function powerTone(level: (typeof POWER_LEVELS)[number]) {
  if (level === 'x1') return 'included'
  if (level === 'x2') return 'addon'
  return 'request'
}

const POWER_BAR_STYLES = {
  included: 'border-gold/60 bg-[linear-gradient(180deg,#e8cc88,#b78f45)] text-[#14100a]',
  addon: 'border-gold/50 bg-gold/15 text-gold',
  request: 'border-dashed border-white/20 bg-white/[0.03] text-muted-foreground',
} as const

export function PowersStrip() {
  const { lang } = useLanguage()
  const c = WELCOME_COPY[lang]
  const labels = { included: c.included, addon: c.addon, request: c.onRequest }

  return (
    <section aria-labelledby="powers-title" className="grid gap-8 md:grid-cols-[1fr_1.1fr] md:items-center">
      <div>
        <SectionHead id="powers-title" eyebrow={c.powersEyebrow} title={c.powersTitle} text={c.powersText} />
        <ul className="mt-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
          {(['included', 'addon', 'request'] as const).map((tone) => (
            <li key={tone} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={`mt-1.5 size-2.5 shrink-0 rounded-full border ${
                  tone === 'included' ? 'border-gold bg-gold' : tone === 'addon' ? 'border-gold/60 bg-gold/20' : 'border-dashed border-white/30'
                }`}
              />
              <span>
                {tone === 'included'
                  ? c.legendIncluded
                  : tone === 'addon'
                    ? fill(c.legendAddon, { price: POWER_X2_PRICE })
                    : <OfficialText>{c.legendRequest}</OfficialText>}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="flex items-end justify-between gap-2 rounded-2xl border border-white/[0.07] bg-surface p-5 sm:gap-3 sm:p-6">
        {POWER_LEVELS.map((level, i) => {
          const tone = powerTone(level)
          return (
            <li key={level} className="flex flex-1 flex-col items-center gap-2">
              <span
                className={`flex w-full items-start justify-center rounded-lg border pt-2 font-display text-sm font-extrabold ${POWER_BAR_HEIGHTS[i]} ${POWER_BAR_STYLES[tone]}`}
              >
                {level}
              </span>
              <span className="text-center text-[11px] leading-tight text-muted-foreground">{labels[tone]}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const STEP_ICONS = [SlidersHorizontal, Send, KeyRound] as const

export function ActivationSteps({ states }: { states: StepState[] }) {
  const { lang } = useLanguage()
  const c = WELCOME_COPY[lang]

  return (
    <section aria-labelledby="steps-title">
      <SectionHead id="steps-title" eyebrow={c.stepsEyebrow} title={c.stepsTitle} />
      <ol className="mt-8 grid gap-3 md:grid-cols-3">
        {c.steps.map((step, i) => {
          const Icon = STEP_ICONS[i]
          const state = states[i] ?? 'todo'
          return (
            <li
              key={step.title}
              className={`rounded-2xl border p-5 sm:p-6 ${
                state === 'current' ? 'border-gold/50 bg-gold/[0.05]' : 'border-white/[0.07] bg-surface'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex size-10 items-center justify-center rounded-full border ${
                    state === 'done'
                      ? 'border-gold bg-gold text-background'
                      : state === 'current'
                        ? 'border-gold/60 bg-gold/10 text-gold'
                        : 'border-white/15 text-muted-foreground'
                  }`}
                >
                  {state === 'done' ? <Check className="size-4" aria-hidden="true" /> : <Icon className="size-4" aria-hidden="true" />}
                </span>
                <span className="font-mono text-xs tracking-widest text-muted-foreground">
                  {String(i + 1).padStart(2, '0')}
                  {state !== 'todo' ? (
                    <span className="text-gold">
                      {' · '}
                      {state === 'done' ? c.stepDone : c.stepCurrent}
                    </span>
                  ) : null}
                </span>
              </div>
              <p className="font-display mt-4 text-base font-bold text-foreground">{step.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground"><OfficialText>{step.text}</OfficialText></p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
