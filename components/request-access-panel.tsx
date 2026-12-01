'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { Check, CircleCheck, Clock3, Copy, LockKeyhole, Radio, ShieldCheck, Trash2, WalletCards } from 'lucide-react'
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
    title: 'Request a quote',
    text: 'Review the configuration that does not have a public price. BullionTeam will confirm its quote and applicable payment instructions.',
    noSelection: 'Choose your Networks above, then submit the configuration for a quote.',
    message: 'Message for BullionTeam (optional)',
    review: 'Quote summary',
    process: 'Do not send funds until BullionTeam confirms the quote and provides the applicable payment instructions.',
    terms: 'I verified the selection and understand that this request is not a payment or an active license.',
    submit: 'Request quote',
    pending: 'Sending…',
    sentTitle: 'Quote request received',
    sentText: 'Your configuration is registered. BullionTeam will contact you through your preferred channel with the quote and next steps.',
    rejectedTitle: 'Your last quote request was not approved',
    rejectedHint: 'You can adjust your selection and send a new quote request.',
    note: 'Note from BullionTeam',
    sent: 'Quote request sent. We will review it shortly.',
    pendingErr: 'You already have a quote request under review.',
    limit: 'Too many requests today. Please try again later.',
    invalid: 'Select at least one network before sending.',
    phone: 'Check your WhatsApp number and accept the authorization, or leave the number empty.',
    whatsapp_saved: 'WhatsApp number saved.',
    whatsapp_removed: 'WhatsApp number removed.',
    unknown: 'We could not complete that. Please try again.',
    continueTitle: 'Optional support',
    continueText: 'Your quote request is saved. You may contact us on WhatsApp or Telegram if you want help; you do not need to repeat the configuration.',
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
    whatsappAction: 'Get help on WhatsApp',
    telegramAction: 'Get help on Telegram',
    prefsTitle: 'Your WhatsApp contact',
    prefsSaved: 'Saved number',
    prefsNone: 'No number saved yet.',
    prefsSave: 'Save number',
    prefsRemove: 'Remove number',
  },
  es: {
    title: 'Solicitá una cotización',
    text: 'Revisá la configuración que no tiene precio público. BullionTeam confirmará su cotización y las instrucciones de pago correspondientes.',
    noSelection: 'Elegí tus Networks arriba y enviá la configuración para cotizar.',
    message: 'Mensaje para BullionTeam (opcional)',
    review: 'Resumen de cotización',
    process: 'No envíes fondos hasta que BullionTeam confirme la cotización y las instrucciones de pago correspondientes.',
    terms: 'Revisé la selección y entiendo que esta solicitud no es un pago ni una licencia activa.',
    submit: 'Solicitar cotización',
    pending: 'Enviando…',
    sentTitle: 'Solicitud de cotización recibida',
    sentText: 'Tu configuración quedó registrada. BullionTeam te contactará por tu canal preferido con la cotización y los próximos pasos.',
    rejectedTitle: 'Tu última solicitud de cotización no fue aprobada',
    rejectedHint: 'Puedes ajustar tu selección y enviar una nueva solicitud de cotización.',
    note: 'Nota de BullionTeam',
    sent: 'Solicitud de cotización enviada. La revisaremos pronto.',
    pendingErr: 'Ya tienes una solicitud de cotización en revisión.',
    limit: 'Demasiadas solicitudes hoy. Inténtalo más tarde.',
    invalid: 'Selecciona al menos una red antes de enviar.',
    phone: 'Revisa tu número de WhatsApp y acepta la autorización, o deja el número vacío.',
    whatsapp_saved: 'Número de WhatsApp guardado.',
    whatsapp_removed: 'Número de WhatsApp eliminado.',
    unknown: 'No pudimos completar la acción. Inténtalo de nuevo.',
    continueTitle: 'Soporte opcional',
    continueText: 'Tu solicitud de cotización quedó guardada. Podés escribirnos por WhatsApp o Telegram si querés ayuda; no necesitás repetir la configuración.',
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
    whatsappAction: 'Obtener ayuda por WhatsApp',
    telegramAction: 'Obtener ayuda por Telegram',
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
      className="btn-gold inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold shadow-[0_14px_35px_-16px_rgba(214,175,98,.65)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <WalletCards className="size-4" aria-hidden="true" />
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
    ? selectionFromPersistedRequest(access.request_networks, access.request_powers, access.request_networks.length === 1)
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
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground"><OfficialText>{c.sentText}</OfficialText></p>
        <div className="mt-6 rounded-2xl border border-gold/25 bg-[linear-gradient(145deg,rgba(214,175,98,.08),rgba(255,255,255,.015))] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-gold">{lang === 'es' ? 'COTIZACIÓN' : 'QUOTE'}</p>
              <p className="mt-1 text-sm font-medium text-foreground">{access.request_networks.join(' · ')} · Power x1{access.request_powers.length ? ` + x${access.request_powers.join(' + x')}` : ''}</p>
            </div>
            <span className="rounded-full border border-amber-300/25 bg-amber-300/[0.08] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-amber-200">{lang === 'es' ? 'En revisión' : 'Under review'}</span>
          </div>
          <ol className="mt-5 grid gap-3 sm:grid-cols-5" aria-label={lang === 'es' ? 'Estado de la cotización' : 'Quote status'}>
            {[
              { label: lang === 'es' ? 'Solicitud creada' : 'Request created', done: true },
              { label: lang === 'es' ? 'En revisión' : 'Under review', active: true },
              { label: lang === 'es' ? 'Precio' : 'Price' },
              { label: lang === 'es' ? 'Instrucciones' : 'Instructions' },
              { label: lang === 'es' ? 'Compra' : 'Purchase' },
            ].map((step, index) => (
              <li key={step.label} className="flex items-center gap-2 sm:flex-col sm:items-start">
                <span className={`flex size-7 shrink-0 items-center justify-center rounded-full border ${step.done ? 'border-gold bg-gold text-black' : step.active ? 'border-amber-300/50 bg-amber-300/10 text-amber-200' : 'border-white/10 bg-white/[0.02] text-muted-foreground'}`}>
                  {step.done ? <CircleCheck className="size-4" aria-hidden="true" /> : step.active ? <Clock3 className="size-3.5" aria-hidden="true" /> : <span className="text-[0.65rem]">{index + 1}</span>}
                </span>
                <span className={`text-xs ${step.done || step.active ? 'text-foreground' : 'text-muted-foreground'}`}>{step.label}</span>
              </li>
            ))}
          </ol>
        </div>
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
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold shadow-[inset_0_1px_0_rgba(255,255,255,.08)]">
          <WalletCards className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.22em] text-gold">BULLION SECURE CHECKOUT</p>
          <h2 id="request-title" className="font-display mt-1 text-xl font-bold text-foreground sm:text-2xl">{c.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{ready ? c.text : c.noSelection}</p>
        </div>
      </div>

      {ready && (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.08fr_.92fr]">
          <section className="rounded-2xl border border-gold/25 bg-[linear-gradient(145deg,rgba(214,175,98,.09),rgba(255,255,255,.018)_55%)] p-5" aria-labelledby="purchase-summary-title">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-gold">01 · {lang === 'es' ? 'COTIZACIÓN' : 'QUOTE'}</p>
                <h3 id="purchase-summary-title" className="font-display mt-1 text-base font-bold text-foreground">{c.review}</h3>
              </div>
              <span className="rounded-full border border-gold/25 bg-gold/[0.08] px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-gold">{lang === 'es' ? 'A COTIZAR' : 'TO QUOTE'}</span>
            </div>
            <SelectionSummary selection={selection} />
          </section>

          <section className="rounded-2xl border border-white/10 bg-black/20 p-5" aria-labelledby="payment-method-title">
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-gold">02 · {lang === 'es' ? 'PRÓXIMOS PASOS' : 'NEXT STEPS'}</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full border border-gold/25 bg-gold/10 text-gold"><WalletCards className="size-5" aria-hidden="true" /></span>
              <div>
                <h3 id="payment-method-title" className="font-display text-base font-bold text-foreground">{lang === 'es' ? 'Confirmación de cotización' : 'Quote confirmation'}</h3>
                <p className="text-xs text-muted-foreground">{lang === 'es' ? 'Antes de cualquier pago' : 'Before any payment'}</p>
              </div>
            </div>
            <div className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{lang === 'es' ? 'Importante' : 'Important'}</p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/85">{lang === 'es' ? 'No envíes fondos hasta recibir el precio final y las instrucciones aplicables a esta configuración.' : 'Do not send funds until you receive the final price and the instructions for this configuration.'}</p>
            </div>
            <ul className="mt-4 flex flex-col gap-2.5 text-xs leading-relaxed text-muted-foreground">
              <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />{lang === 'es' ? 'BullionTeam confirma el precio cotizado' : 'BullionTeam confirms the quoted price'}</li>
              <li className="flex gap-2"><Radio className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />{lang === 'es' ? 'Recibirás los próximos pasos por tu canal elegido' : 'You receive next steps through your selected channel'}</li>
              <li className="flex gap-2"><LockKeyhole className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />{lang === 'es' ? 'Nunca solicitamos acceso a tu billetera' : 'We never request access to your wallet'}</li>
            </ul>
          </section>
        </div>
      )}
      <form action={requestAccessAction} className="mt-5 flex flex-col gap-4">
        {networks.map((n) => (
          <input key={n} type="hidden" name="networks" value={n} />
        ))}
        {powers.map((p) => (
          <input key={p} type="hidden" name="powers" value={p} />
        ))}
        {!isMulti && networks.length === 1 ? <input type="hidden" name="welcome" value="on" /> : null}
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
