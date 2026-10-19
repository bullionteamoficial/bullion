'use client'

import { useFormStatus } from 'react-dom'
import { Inbox } from 'lucide-react'
import { requestAccessAction } from '@/app/dashboard/actions'
import { useLanguage } from '@/components/language-provider'
import { NETWORK_OPTIONS } from '@/lib/control-center-shared'
import { hasSelection, useSelection } from '@/lib/selection'
import { SelectionSummary } from '@/components/selection-summary'
import type { MyAccess } from '@/lib/supabase/my-access'

const COPY = {
  en: {
    title: 'Send your request',
    text: 'We will review it and activate your license once your purchase is confirmed.',
    noSelection: 'Choose your networks in Plans first, then send your request here.',
    message: 'Message for BullionTeam (optional)',
    review: 'Review your monthly request',
    process: 'This sends a request for review, not a payment. BullionTeam will confirm the final amount and activation directly with you.',
    terms: 'I understand that this is a request, not an automatic purchase or activation.',
    submit: 'Send request',
    pending: 'Sending…',
    sentTitle: 'Request received',
    sentText: 'BullionTeam is reviewing it. You will see the update here as soon as it is processed.',
    rejectedTitle: 'Your last request was not approved',
    rejectedHint: 'You can adjust your selection and send a new request.',
    note: 'Note from BullionTeam',
    sent: 'Request sent. We will review it shortly.',
    pendingErr: 'You already have a request under review.',
    limit: 'Too many requests today. Please try again later.',
    invalid: 'Select at least one network before sending.',
    unknown: 'We could not send your request. Please try again.',
  },
  es: {
    title: 'Envía tu solicitud',
    text: 'La revisaremos y activaremos tu licencia cuando se confirme tu compra.',
    noSelection: 'Primero elige tus redes en Planes y luego envía aquí tu solicitud.',
    message: 'Mensaje para BullionTeam (opcional)',
    review: 'Revisa tu solicitud mensual',
    process: 'Esto envía una solicitud para revisión, no un pago. BullionTeam confirmará el importe final y la activación directamente contigo.',
    terms: 'Entiendo que esto es una solicitud, no una compra ni activación automática.',
    submit: 'Enviar solicitud',
    pending: 'Enviando…',
    sentTitle: 'Solicitud recibida',
    sentText: 'BullionTeam la está revisando. Verás la actualización aquí en cuanto se procese.',
    rejectedTitle: 'Tu última solicitud no fue aprobada',
    rejectedHint: 'Puedes ajustar tu selección y enviar una nueva solicitud.',
    note: 'Nota de BullionTeam',
    sent: 'Solicitud enviada. La revisaremos pronto.',
    pendingErr: 'Ya tienes una solicitud en revisión.',
    limit: 'Demasiadas solicitudes hoy. Inténtalo más tarde.',
    invalid: 'Selecciona al menos una red antes de enviar.',
    unknown: 'No pudimos enviar tu solicitud. Inténtalo de nuevo.',
  },
} as const

function Submit({ label, pendingLabel, disabled }: { label: string; pendingLabel: string; disabled: boolean }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Inbox className="size-4" aria-hidden="true" />
      {pending ? pendingLabel : label}
    </button>
  )
}

export function RequestAccessPanel({ access, notice }: { access: MyAccess | null; notice?: string }) {
  const { lang } = useLanguage()
  const { selection } = useSelection()
  const c = COPY[lang]

  const isMulti = selection.networks.includes('MULTI')
  const networks = isMulti ? [...NETWORK_OPTIONS] : selection.networks.filter((n) => n !== 'MULTI')
  const powers = selection.powers.map((p) => Number(p.replace('x', '')))
  const ready = hasSelection(selection) && networks.length > 0

  const messages: Record<string, string> = {
    sent: c.sent,
    pending: c.pendingErr,
    limit: c.limit,
    invalid: c.invalid,
    unknown: c.unknown,
  }
  const feedback = notice ? messages[notice] : null
  const isError = notice !== undefined && notice !== 'sent'

  const feedbackNode = feedback ? (
    <p
      role={isError ? 'alert' : 'status'}
      className={`mb-4 rounded-xl border px-4 py-3 text-sm ${isError ? 'border-red-400/40 bg-red-400/10 text-red-200' : 'border-gold/40 bg-gold/10 text-gold'}`}
    >
      {feedback}
    </p>
  ) : null

  if (access?.request_status === 'pending') {
    return (
      <section className="card-premium card-static rounded-2xl p-6 sm:p-7" aria-labelledby="request-title">
        {feedbackNode}
        <h2 id="request-title" className="font-display text-base font-bold text-foreground">
          {c.sentTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.sentText}</p>
        <p className="mt-3 text-sm text-foreground">{access.request_networks.join(' · ')}</p>
      </section>
    )
  }

  return (
    <section className="card-premium card-static rounded-2xl p-6 sm:p-7" aria-labelledby="request-title">
      {feedbackNode}
      {access?.request_status === 'rejected' ? (
        <div className="mb-5 rounded-xl border border-white/15 bg-white/[0.03] p-4">
          <p className="text-sm font-semibold text-foreground">{c.rejectedTitle}</p>
          {access.request_admin_note ? (
            <p className="mt-1 text-sm text-muted-foreground">
              {c.note}: {access.request_admin_note}
            </p>
          ) : null}
          <p className="mt-1 text-xs text-muted-foreground">{c.rejectedHint}</p>
        </div>
      ) : null}
      <h2 id="request-title" className="font-display text-base font-bold text-foreground">
        {c.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{ready ? c.text : c.noSelection}</p>

      {ready && (
        <div className="mt-5 rounded-xl border border-gold/25 bg-gold/[0.04] p-4">
          <h3 className="mb-4 text-sm font-semibold text-foreground">{c.review}</h3>
          <SelectionSummary selection={selection} />
        </div>
      )}
      <form action={requestAccessAction} className="mt-4 space-y-4">
        {networks.map((n) => (
          <input key={n} type="hidden" name="networks" value={n} />
        ))}
        {powers.map((p) => (
          <input key={p} type="hidden" name="powers" value={p} />
        ))}
        <div>
          <label htmlFor="request-message" className="text-xs uppercase tracking-wider text-muted-foreground">
            {c.message}
          </label>
          <textarea
            id="request-message"
            name="message"
            rows={2}
            maxLength={500}
            className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
          />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{c.process}</p>
        <label className="flex items-start gap-3 text-xs leading-relaxed text-foreground/80">
          <input type="checkbox" required className="mt-0.5 accent-[#d6af62]" />
          <span>{c.terms}</span>
        </label>
        <Submit label={c.submit} pendingLabel={c.pending} disabled={!ready} />
      </form>
    </section>
  )
}
