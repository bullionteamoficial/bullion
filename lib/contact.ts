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
