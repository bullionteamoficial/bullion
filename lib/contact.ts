/** Official BULLION WhatsApp line. Digits only, international format (wa.me style). */
export const WHATSAPP_NUMBER = '5493416015288'
export const WHATSAPP_DISPLAY = '+54 9 341 601-5288'

export function buildWhatsAppLink(message?: string): string {
  const base = 'https://wa.me/' + WHATSAPP_NUMBER
  return message ? base + '?text=' + encodeURIComponent(message) : base
}

/** Single visual treatment for the official WhatsApp CTA across BULLION. */
export const WHATSAPP_CTA_CLASS =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-gold/40 bg-[linear-gradient(135deg,#e8c77c,#d6af62_52%,#b98f3c)] px-5 py-3 text-sm font-bold text-[#171208] shadow-[0_10px_28px_-12px_rgba(214,175,98,0.7),inset_0_1px_0_rgba(255,255,255,0.28)] transition-[transform,box-shadow,filter] hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold'

export const WHATSAPP_COUNTRIES = [
  { code: 'AR', dial: '54', name: 'Argentina' },
  { code: 'UY', dial: '598', name: 'Uruguay' },
  { code: 'CL', dial: '56', name: 'Chile' },
  { code: 'PY', dial: '595', name: 'Paraguay' },
  { code: 'BO', dial: '591', name: 'Bolivia' },
  { code: 'PE', dial: '51', name: 'Perú' },
  { code: 'EC', dial: '593', name: 'Ecuador' },
  { code: 'CO', dial: '57', name: 'Colombia' },
  { code: 'VE', dial: '58', name: 'Venezuela' },
  { code: 'MX', dial: '52', name: 'México' },
  { code: 'PA', dial: '507', name: 'Panamá' },
  { code: 'CR', dial: '506', name: 'Costa Rica' },
  { code: 'BR', dial: '55', name: 'Brasil' },
  { code: 'ES', dial: '34', name: 'España' },
  { code: 'US', dial: '1', name: 'USA / Canada' },
] as const

export type WhatsAppCountryCode = (typeof WHATSAPP_COUNTRIES)[number]['code']

/**
 * Builds an E.164 number (+<digits>) from a country and a national number.
 * Argentine mobiles are stored as +549… (the format WhatsApp uses).
 * Returns null when the number cannot be valid.
 */
export function toE164(countryCode: string, national: string): string | null {
  const country = WHATSAPP_COUNTRIES.find(c => c.code === countryCode)
  if (!country) return null
  let digits = national.replace(/\D/g, '').replace(/^0+/, '')
  if (country.dial === '54') {
    if (!digits.startsWith('9')) digits = '9' + digits
    if (digits.length !== 11) return null
  }
  if (digits.length < 6 || country.dial.length + digits.length > 15) return null
  return '+' + country.dial + digits
}

export function parseE164(e164: string | null | undefined): { country: WhatsAppCountryCode; national: string } | null {
  if (!e164 || !/^\+[1-9]\d{7,14}$/.test(e164)) return null
  const digits = e164.slice(1)
  const match = [...WHATSAPP_COUNTRIES]
    .sort((a, b) => b.dial.length - a.dial.length)
    .find(c => digits.startsWith(c.dial))
  if (!match) return null
  const national = digits.slice(match.dial.length)
  return { country: match.code, national: match.dial === '54' ? national.replace(/^9/, '') : national }
}

/** wa.me link to a customer, only valid for stored E.164 numbers. */
export function buildCustomerWhatsAppLink(e164: string, message?: string): string | null {
  if (!/^\+[1-9]\d{7,14}$/.test(e164)) return null
  const base = 'https://wa.me/' + e164.slice(1)
  return message ? base + '?text=' + encodeURIComponent(message) : base
}
