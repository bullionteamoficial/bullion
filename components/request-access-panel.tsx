'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { Check, Copy, Inbox, Trash2 } from 'lucide-react'
import { removeContactPrefsAction, requestAccessAction, saveContactPrefsAction } from '@/app/dashboard/actions'
import { useLanguage } from '@/components/language-provider'
import { OfficialText } from '@/components/official-badge'
import { TelegramButton, WhatsAppButton } from '@/components/contact-buttons'
import { WhatsAppPrefsFields } from '@/components/whatsapp-prefs-fields'
import { parseE164 } from '@/lib/contact'
import { buildContactMessage, telegramFor, whatsAppFor } from '@/lib/contact-message'
import { NETWORK_OPTIONS } from '@/lib/control-center-shared'
import { hasSelection, selectionFromPersistedRequest, useSelection } from '@/lib/selection'
import { SelectionSummary } from '@/components/selection-summary'
import { UtmFields } from '@/components/utm-capture'
import type { MyAccess } from '@/lib/supabase/my-access'
import type { ContactPrefs } from '@/lib/supabase/contact-prefs'

const COPY = {
  en: {
    title: 'Send your request',
    text: 'We will review it and activate your license once your purchase is confirmed.',
    noSelection: 'Choose your Networks above, then submit your request below.',
    message: 'Message for BullionTeam (optional)',
    review: 'Review your monthly request',
    process: 'This sends a request for review, not a payment. BullionTeam will confirm the final amount and activation directly with you.',
    terms: 'I understand that this is a request, not an automatic purchase or activation.',
    submit: 'Send request',
    pending: 'Sending…',
    sentTitle: 'Request received',
    sentText: 'BullionTeam will reply through the contact you provided. You can also write to us below. Follow the status here; access activates once your purchase is confirmed.',
    rejectedTitle: 'Your last request was not approved',
    rejectedHint: 'You can adjust your selection and send a new request.',
    note: 'Note from BullionTeam',
    sent: 'Request sent. We will review it shortly.',
    pendingErr: 'You already have a request under review.',
    limit: 'Too many requests today. Please try again later.',
    invalid: 'Select at least one network before sending.',
    phone: 'Check your WhatsApp number and accept the authorization, or leave the number empty.',
    whatsapp_saved: 'WhatsApp number saved.',
    whatsapp_removed: 'WhatsApp number removed.',
    unknown: 'We could not complete that. Please try again.',
    continueTitle: 'Continue with BullionTeam',
    continueText: 'Your saved request is ready. Write to us on WhatsApp or Telegram and we will coordinate activation without asking for the configuration again.',
    copyMessage: 'Copy message',
    copied: 'Message copied',
    preferredContact: 'Preferred contact channel',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    email: 'Email',
    telegramHandle: 'Telegram username',
    telegramHint: 'E.g. @yourname',
    telegramErr: 'Enter a valid Telegram username (5 to 32 letters, numbers or underscores).',
    contactErr: 'Add the contact detail for your preferred channel.',
    whatsappAction: 'Continue on WhatsApp',
    telegramAction: 'Continue on Telegram',
    prefsTitle: 'Your WhatsApp contact',
    prefsSaved: 'Saved number',
    prefsNone: 'No number saved yet.',
    prefsSave: 'Save number',
    prefsRemove: 'Remove number',
  },
  es: {
    title: 'Envía tu solicitud',
    text: 'La revisaremos y activaremos tu licencia cuando se confirme tu compra.',
    noSelection: 'Elegí tus Networks arriba y enviá tu solicitud acá mismo.',
    message: 'Mensaje para BullionTeam (opcional)',
    review: 'Revisa tu solicitud mensual',
    process: 'Esto envía una solicitud para revisión, no un pago. BullionTeam confirmará el importe final y la activación directamente contigo.',
    terms: 'Entiendo que esto es una solicitud, no una compra ni activación automática.',
    submit: 'Enviar solicitud',
    pending: 'Enviando…',
    sentTitle: 'Solicitud recibida',
    sentText: 'BullionTeam responderá por el contacto que indicaste. También puedes escribirnos abajo. Consulta el estado aquí; el acceso se activa cuando se confirme tu compra.',
    rejectedTitle: 'Tu última solicitud no fue aprobada',
    rejectedHint: 'Puedes ajustar tu selección y enviar una nueva solicitud.',
    note: 'Nota de BullionTeam',
    sent: 'Solicitud enviada. La revisaremos pronto.',
    pendingErr: 'Ya tienes una solicitud en revisión.',
    limit: 'Demasiadas solicitudes hoy. Inténtalo más tarde.',
    invalid: 'Selecciona al menos una red antes de enviar.',
    phone: 'Revisa tu número de WhatsApp y acepta la autorización, o deja el número vacío.',
    whatsapp_saved: 'Número de WhatsApp guardado.',
    whatsapp_removed: 'Número de WhatsApp eliminado.',
    unknown: 'No pudimos completar la acción. Inténtalo de nuevo.',
    continueTitle: 'Continuá con BullionTeam',
    continueText: 'Tu solicitud guardada está lista. Escribinos por WhatsApp o Telegram y coordinamos la activación sin repetir la configuración.',
    copyMessage: 'Copiar mensaje',
    copied: 'Mensaje copiado',
    preferredContact: 'Canal de contacto preferido',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    email: 'Email',
    telegramHandle: 'Usuario de Telegram',
    telegramHint: 'Ej.: @tunombre',
    telegramErr: 'Ingresa un usuario de Telegram válido (5 a 32 letras, números o guion bajo).',
    contactErr: 'Agrega el dato de contacto del canal elegido.',
    whatsappAction: 'Continuar por WhatsApp',
    telegramAction: 'Continuar por Telegram',
    prefsTitle: 'Tu contacto por WhatsApp',
    prefsSaved: 'Número guardado',
    prefsNone: 'Todavía no guardaste un número.',
    prefsSave: 'Guardar número',
    prefsRemove: 'Eliminar número',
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

export function RequestAccessPanel({
  access,
  notice,
  email,
  contactPrefs,
}: {
  access: MyAccess | null
  notice?: string
  email?: string
  contactPrefs?: ContactPrefs | null
}) {
  const { lang } = useLanguage()
  const { selection } = useSelection()
  const [copied, setCopied] = useState(false)
  const [channel, setChannel] = useState<'whatsapp' | 'telegram' | 'email'>('email')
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
    phone: c.phone,
    telegram: c.telegramErr,
    contact: c.contactErr,
    whatsapp_saved: c.whatsapp_saved,
    whatsapp_removed: c.whatsapp_removed,
    unknown: c.unknown,
  }
  const feedback = notice ? messages[notice] : null
  const isError = notice !== undefined && !['sent', 'whatsapp_saved', 'whatsapp_removed'].includes(notice)

  const confirmedSelection = access?.request_networks?.length
    ? selectionFromPersistedRequest(access.request_networks, access.request_powers, selection.welcome && access.request_networks.length === 1)
    : null
  const messageInput = { lang, selection: confirmedSelection, email, requestId: contactPrefs?.latest_request_id, intent: 'activate' as const }
  const message = confirmedSelection ? buildContactMessage(messageInput) : ''
  const stored = parseE164(contactPrefs?.whatsapp_e164)

  const copyMessage = async () => {
    if (!message) return
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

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
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground"><OfficialText>{c.sentText}</OfficialText></p>
        <p className="mt-3 text-xs font-medium uppercase tracking-wider text-gold">{lang === 'es' ? 'Estado: pendiente de confirmación comercial' : 'Status: pending commercial confirmation'}</p>
        <p className="mt-3 text-sm text-foreground">{access.request_networks.join(' · ')} · Power x1{access.request_powers.length ? ` + x${access.request_powers.join(' + x')}` : ''}</p>
        {confirmedSelection ? (
          <div className="mt-5 rounded-2xl border border-gold/30 bg-gold/[0.06] p-4 sm:p-5">
            <h3 className="font-display text-sm font-bold text-foreground">{c.continueTitle}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.continueText}</p>
            <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3">
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground/80">{message}</p>
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <WhatsAppButton href={whatsAppFor(messageInput)} location="request-pending" label={c.whatsappAction} />
              <TelegramButton href={telegramFor(messageInput)} message={message} location="request-pending" label={c.telegramAction} />
              <button
                type="button"
                onClick={copyMessage}
                className="btn-ghost inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-foreground"
              >
                {copied ? <Check className="size-4 text-gold" aria-hidden="true" /> : <Copy className="size-4 text-gold" aria-hidden="true" />}
                {copied ? c.copied : c.copyMessage}
              </button>
            </div>
          </div>
        ) : null}
        <div className="mt-5 rounded-2xl border border-white/10 p-4 sm:p-5">
          <h3 className="font-display text-sm font-bold text-foreground">{c.prefsTitle}</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {contactPrefs?.whatsapp_e164 ? `${c.prefsSaved}: ${contactPrefs.whatsapp_e164}` : c.prefsNone}
          </p>
          <form action={saveContactPrefsAction} className="mt-3 space-y-3">
            <WhatsAppPrefsFields
              defaultCountry={stored?.country ?? 'AR'}
              defaultNumber={stored?.national ?? ''}
              defaultConsent={contactPrefs?.whatsapp_consent ?? false}
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="submit" className="btn-ghost inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium text-foreground">
                {c.prefsSave}
              </button>
              {contactPrefs?.whatsapp_e164 ? (
                <button
                  type="submit"
                  formAction={removeContactPrefsAction}
                  formNoValidate
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm text-muted-foreground hover:text-foreground"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  {c.prefsRemove}
                </button>
              ) : null}
            </div>
          </form>
        </div>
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
        {selection.welcome && !isMulti && networks.length === 1 ? <input type="hidden" name="welcome" value="on" /> : null}
        <UtmFields />
        <fieldset className="rounded-xl border border-white/10 p-3">
          <legend className="px-1 text-xs font-medium text-muted-foreground">{c.preferredContact}</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
            {(['whatsapp', 'telegram', 'email'] as const).map(value => (
              <label key={value} className="flex items-center gap-2">
                <input type="radio" name="contact_channel" value={value} className="accent-[#d6af62]" checked={channel === value} onChange={() => setChannel(value)} />
                {c[value]}
              </label>
            ))}
          </div>
        </fieldset>
        {channel === 'email' ? (
          <p className="break-all text-sm text-muted-foreground">{lang === 'es' ? 'Te responderemos al correo de tu cuenta: ' : 'We will reply to your account email: '}{email}</p>
        ) : null}
        {channel === 'telegram' ? (
          <div>
            <label htmlFor="telegram-handle" className="text-xs uppercase tracking-wider text-muted-foreground">{c.telegramHandle}</label>
            <input
              id="telegram-handle"
              name="telegram_handle"
              type="text"
              required
              maxLength={40}
              autoComplete="off"
              placeholder={c.telegramHint}
              className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
            />
          </div>
        ) : null}
        {channel === 'whatsapp' ? (
          <WhatsAppPrefsFields
            defaultCountry={stored?.country ?? 'AR'}
            defaultNumber={stored?.national ?? ''}
            defaultConsent={contactPrefs?.whatsapp_consent ?? false}
          />
        ) : null}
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
        <p className="text-xs leading-relaxed text-muted-foreground"><OfficialText>{c.process}</OfficialText></p>
        <label className="flex items-start gap-3 text-xs leading-relaxed text-foreground/80">
          <input type="checkbox" required className="mt-0.5 accent-[#d6af62]" />
          <span>{c.terms}</span>
        </label>
        <Submit label={c.submit} pendingLabel={c.pending} disabled={!ready} />
      </form>
    </section>
  )
}
