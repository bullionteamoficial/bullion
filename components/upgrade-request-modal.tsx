'use client'

import { requestAccessAction } from '@/app/dashboard/actions'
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

function describe(item: LockedItem) {
  return item.kind === 'network'
    ? { title: `Solicitar red ${item.id}`, label: `la red ${item.id}` }
    : { title: `Solicitar potencia x${item.id}`, label: `la potencia x${item.id}` }
}

export function UpgradeRequestModal({ item, owned, onClose }: UpgradeRequestModalProps) {
  const text = item ? describe(item) : null
  const networks = item?.kind === 'network' ? [...owned.networks, item.id] : owned.networks
  const powers = item?.kind === 'power' ? [...owned.powers, item.id] : owned.powers

  return (
    <Modal
      open={item !== null}
      onClose={onClose}
      title={text?.title ?? 'Solicitar acceso'}
      description={
        <OfficialText focusable={false}>{`Tu licencia actual no incluye ${text?.label ?? 'esta opción'}. Envía una solicitud y BullionTeam la revisará.`}</OfficialText>
      }
      accent="cyan"
      footer={
        <>
          <NeonButton tone="ghost" onClick={onClose}>
            Cancelar
          </NeonButton>
          <NeonButton tone="cyan" type="submit" form="upgrade-request-form">
            Enviar solicitud
          </NeonButton>
        </>
      }
    >
      <form id="upgrade-request-form" action={requestAccessAction} className="space-y-2">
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
          Se mantendrán tus redes y potencias actuales y se añadirá la que elegiste. La activación la
          decide el administrador; no se aplica de forma automática.
        </p>
      </form>
    </Modal>
  )
}
