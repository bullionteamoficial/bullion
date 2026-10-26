/**
 * The official WhatsApp Business number is intentionally not hard-coded.
 * Configure NEXT_PUBLIC_BULLION_WHATSAPP_NUMBER with international digits,
 * e.g. 549XXXXXXXXXX (no +, spaces, punctuation or wa.me prefix).
 */
export function buildWhatsAppLink(message: string): string | null {
  const number = process.env.NEXT_PUBLIC_BULLION_WHATSAPP_NUMBER?.trim() ?? ''
  if (!/^\d{8,15}$/.test(number)) return null
  return 'https://wa.me/' + number + '?text=' + encodeURIComponent(message)
}

/** Single visual treatment for the official WhatsApp CTA across BULLION. */
export const WHATSAPP_CTA_CLASS =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-[#082413] shadow-[0_5px_20px_rgba(37,211,102,0.20)] transition-colors hover:bg-[#4BE588] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]'
