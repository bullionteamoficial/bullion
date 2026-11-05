'use client'

import { requestAccessAction } from '@/app/dashboard/actions'
import { useLanguage } from '@/components/language-provider'
import { Modal } from '@/components/modal'
import { NeonButton } from '@/components/neon-button'
import { OfficialText } from '@/components/official-badge'
import type { LockedItem } from '@/lib/dashboard-permissions'

interface UpgradeRequestModalProps {
  item: LockedItem | null
  owned: { networks: string[]; powers: number[] }
  onClose: () => void
}

export const REQUEST_NOTICES: Record<string, { tone: 'ok' | 'error'; text: string }> = {
  sent: { tone: 'ok', text: 'Solicitud enviada. BullionTeam la revisará y verás el cambio aquí cuando se apruebe.' },
  pending: { tone: 'error', text: 'Ya tienes una solicitud en revisión. Espera su resolución antes de enviar otra.' },
  limit: { tone: 'error', text: 'Has enviado demasiadas solicitudes hoy. Inténtalo más tarde.' },
  invalid: { tone: 'error', text: 'No se pudo enviar la solicitud. Revisa los datos e inténtalo de nuevo.' },
  unknown: { tone: 'error', text: 'No se pudo enviar la solicitud. Inténtalo de nuevo en unos minutos.' },
}

export const REQUEST_NOTICES_EN: Record<string, { tone: 'ok' | 'error'; text: string }> = {
  sent: { tone: 'ok', text: 'Request sent. BullionTeam will review it and the change will appear here once approved.' },
  pending: { tone: 'error', text: 'You already have a request under review. Wait for its resolution before sending another.' },
  limit: { tone: 'error', text: 'You have sent too many requests today. Try again later.' },
  invalid: { tone: 'error', text: 'The request could not be sent. Review the details and try again.' },
  unknown: { tone: 'error', text: 'The request could not be sent. Try again in a few minutes.' },
}

function describe(item: LockedItem) {
  return item.kind === 'network'
    ? { title: `Solicitar red ${item.id}`, label: `la red ${item.id}` }
    : { title: `Solicitar potencia x${item.id}`, label: `la potencia x${item.id}` }
}

export function UpgradeRequestModal({ item, owned, onClose }: UpgradeRequestModalProps) {
  const { lang } = useLanguage()
  const text = item ? (lang === 'es' ? describe(item) : item.kind === 'network'
    ? { title: `Request network ${item.id}`, label: `${item.id} network` }
    : { title: `Request power x${item.id}`, label: `x${item.id} power` }) : null
  const networks = item?.kind === 'network' ? [...owned.networks, item.id] : owned.networks
  const powers = item?.kind === 'power' ? [...owned.powers, item.id] : owned.powers

  return (
    <Modal
      open={item !== null}
      onClose={onClose}
      title={text?.title ?? (lang === 'es' ? 'Solicitar acceso' : 'Request access')}
      description={
        <OfficialText focusable={false}>{lang === 'es' ? `Tu licencia actual no incluye ${text?.label ?? 'esta opción'}. Envía una solicitud y BullionTeam la revisará.` : `Your current license does not include ${text?.label ?? 'this option'}. Send a request and BullionTeam will review it.`}</OfficialText>
      }
      accent="cyan"
      footer={
        <>
          <NeonButton tone="ghost" onClick={onClose}>
            {lang === 'es' ? 'Cancelar' : 'Cancel'}
          </NeonButton>
          <NeonButton tone="cyan" type="submit" form="upgrade-request-form">
            {lang === 'es' ? 'Enviar solicitud' : 'Send request'}
          </NeonButton>
        </>
      }
    >
      <form id="upgrade-request-form" action={requestAccessAction} className="space-y-2">
        <input type="hidden" name="contact_channel" value="email" />
        <p className="text-xs leading-relaxed text-dim">{lang === 'es' ? 'Responderemos a esta solicitud por el correo de tu cuenta.' : 'We will reply to this request at your account email.'}</p>
        {networks.map((id) => (
          <input key={`n-${id}`} type="hidden" name="networks" value={id} />
        ))}
        {powers.map((id) => (
          <input key={`p-${id}`} type="hidden" name="powers" value={id} />
        ))}
        <input
          type="hidden"
          name="message"
          value={text ? `Solicitud desde el Dashboard: ${text.label}.` : ''}
        />
        <p className="text-xs leading-relaxed text-dim">
          {lang === 'es'
            ? 'Se mantendrán tus redes y potencias actuales y se añadirá la que elegiste. La activación la decide el administrador; no se aplica de forma automática.'
            : 'Your current networks and powers will be kept and your selection will be added. Activation is decided by the administrator and is not applied automatically.'}
        </p>
      </form>
    </Modal>
  )
}
