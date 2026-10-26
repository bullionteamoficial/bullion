'use client'

import { useId } from 'react'
import { useLanguage } from '@/components/language-provider'
import { WHATSAPP_COUNTRIES } from '@/lib/contact'

const COPY = {
  es: {
    legend: 'Tu WhatsApp (opcional)',
    country: 'País',
    number: 'Número de WhatsApp',
    hint: 'Sin el 0 inicial ni el 15. Ej.: 341 555 1234',
    consent: 'Autorizo a BULLION a contactarme por WhatsApp a este número para coordinar mi licencia. Puedo cambiarlo o eliminarlo cuando quiera.',
  },
  en: {
    legend: 'Your WhatsApp (optional)',
    country: 'Country',
    number: 'WhatsApp number',
    hint: 'Without the leading 0 or 15. E.g. 341 555 1234',
    consent: 'I authorize BULLION to contact me on WhatsApp at this number to coordinate my license. I can change or remove it at any time.',
  },
} as const

export function WhatsAppPrefsFields({
  defaultCountry = 'AR',
  defaultNumber = '',
  defaultConsent = false,
}: {
  defaultCountry?: string
  defaultNumber?: string
  defaultConsent?: boolean
}) {
  const { lang } = useLanguage()
  const c = COPY[lang]
  const id = useId()
  const field = 'mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.03] px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-gold/60 focus:ring-1 focus:ring-gold/30'
  return (
    <fieldset className="rounded-xl border border-white/10 p-3 sm:p-4">
      <legend className="px-1 text-xs font-medium text-muted-foreground">{c.legend}</legend>
      <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] gap-3">
        <label htmlFor={id + '-country'} className="text-xs text-muted-foreground">
          {c.country}
          <select id={id + '-country'} name="whatsapp_country" defaultValue={defaultCountry} className={field}>
            {WHATSAPP_COUNTRIES.map(country => (
              <option key={country.code} value={country.code}>{country.name} (+{country.dial})</option>
            ))}
          </select>
        </label>
        <label htmlFor={id + '-number'} className="text-xs text-muted-foreground">
          {c.number}
          <input
            id={id + '-number'}
            name="whatsapp_number"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            maxLength={20}
            defaultValue={defaultNumber}
            aria-describedby={id + '-hint'}
            className={field}
          />
        </label>
      </div>
      <p id={id + '-hint'} className="mt-2 text-xs text-muted-foreground">{c.hint}</p>
      <label className="mt-3 flex items-start gap-3 text-xs leading-relaxed text-foreground/80">
        <input type="checkbox" name="whatsapp_consent" defaultChecked={defaultConsent} className="mt-0.5 accent-[#d6af62]" />
        <span>{c.consent}</span>
      </label>
    </fieldset>
  )
}
