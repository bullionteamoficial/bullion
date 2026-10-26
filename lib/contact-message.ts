import { buildWhatsAppLink } from '@/lib/contact'
import { TELEGRAM_URL } from '@/lib/content'
import { networkTotal, sortNetworks, sortPowers, type Selection } from '@/lib/selection'
import { POWER_X2_PRICE } from '@/lib/content'

export type ContactIntent = 'consult' | 'activate'

type MessageInput = {
  lang: 'es' | 'en'
  selection?: Selection | null
  email?: string | null
  requestId?: string | null
  intent?: ContactIntent
}

/** Short, human-readable reference taken from the request UUID. */
export function requestRef(requestId?: string | null) {
  return requestId ? requestId.replace(/-/g, '').slice(0, 8).toUpperCase() : null
}

export function buildContactMessage({ lang, selection, email, requestId, intent = 'consult' }: MessageInput) {
  const es = lang === 'es'
  const lines = [
    intent === 'activate'
      ? es ? 'Hola BULLION, envié una solicitud de activación y quiero coordinar los próximos pasos.' : 'Hello BULLION, I sent an activation request and would like to coordinate next steps.'
      : es ? 'Hola BULLION, quiero consultar sobre una licencia.' : 'Hello BULLION, I would like to ask about a license.',
  ]
  if (selection && selection.networks.length > 0) {
    const names = selection.networks.includes('MULTI')
      ? `Multi-Chain (${es ? 'BTC, ETH, SOL, LTC, DOGE y XMR' : 'BTC, ETH, SOL, LTC, DOGE and XMR'})`
      : sortNetworks(selection.networks).join(', ')
    const powers = sortPowers(selection.powers)
    const quotedPowers = powers.filter((power) => power !== 'x2')
    const monthly = networkTotal(selection) + (selection.powers.includes('x2') ? POWER_X2_PRICE : 0)
    lines.push('')
    lines.push('Networks: ' + names)
    lines.push('Powers: ' + (powers.length ? 'x1 + ' + powers.join(', ') : es ? 'x1 incluido' : 'x1 included'))
    lines.push((es ? 'Importe conocido: ' : 'Known amount: ') + `USD ${monthly}/${es ? 'mes' : 'month'}`)
    if (quotedPowers.length > 0) {
      lines.push((es ? 'Cotización pendiente: ' : 'Pending quote: ') + quotedPowers.join(', '))
    }
  }
  if (email) lines.push('', (es ? 'Mi cuenta BULLION: ' : 'My BULLION account: ') + email)
  const ref = requestRef(requestId)
  if (ref) lines.push((es ? 'Solicitud: #' : 'Request: #') + ref)
  lines.push('', es
    ? 'Quisiera confirmar la disponibilidad, el precio final y las opciones de pago para continuar con la activación. Gracias.'
    : 'I would like to confirm availability, the final price, and payment options to continue with activation. Thank you.')
  return lines.join('\n')
}

export function whatsAppFor(input: MessageInput) {
  return buildWhatsAppLink(buildContactMessage(input))
}

export function telegramFor(_input: MessageInput) {
  return TELEGRAM_URL
}
