'use client'

import { useRouter } from 'next/navigation'
import { useCallback } from 'react'
import { useLanguage } from '@/components/language-provider'
import { Modal } from '@/components/modal'
import { NeonButton } from '@/components/neon-button'
import type { LockedItem } from '@/lib/dashboard-permissions'
import { quoteUpgrade } from '@/lib/crypto/upgrade'
import { NowPaymentsCheckout } from '@/components/nowpayments-checkout'

interface UpgradeRequestModalProps {
  item: LockedItem | null
  owned: { networks: string[]; powers: number[] }
  checkoutAvailable: boolean
  onClose: () => void
}

export const REQUEST_NOTICES: Record<string, { tone: 'ok' | 'error'; text: string }> = {
  sent: { tone: 'ok', text: 'Solicitud enviada correctamente.' },
  pending: { tone: 'error', text: 'Ya existe una operación en curso.' },
  limit: { tone: 'error', text: 'Has realizado demasiados intentos hoy. Inténtalo más tarde.' },
  invalid: { tone: 'error', text: 'No se pudo procesar la operación.' },
  unknown: { tone: 'error', text: 'No se pudo completar la operación. Inténtalo de nuevo.' },
}

export const REQUEST_NOTICES_EN: Record<string, { tone: 'ok' | 'error'; text: string }> = {
  sent: { tone: 'ok', text: 'Operation submitted successfully.' },
  pending: { tone: 'error', text: 'There is already an operation in progress.' },
  limit: { tone: 'error', text: 'Too many attempts today. Try again later.' },
  invalid: { tone: 'error', text: 'The operation could not be processed.' },
  unknown: { tone: 'error', text: 'The operation could not be completed. Try again.' },
}

function itemCopy(item: LockedItem | null, lang: 'es' | 'en') {
  if (!item) return { title: lang === 'es' ? 'Comprar ampliación' : 'Purchase upgrade', label: '' }
  if (item.kind === 'network') {
    return {
      title: lang === 'es' ? `Comprar red ${item.id}` : `Purchase ${item.id} network`,
      label: lang === 'es' ? `Red ${item.id}` : `${item.id} network`,
    }
  }
  return {
    title: lang === 'es' ? `Comprar potencia x${item.id}` : `Purchase power x${item.id}`,
    label: lang === 'es' ? `Potencia x${item.id}` : `Power x${item.id}`,
  }
}

export function UpgradeRequestModal({item, owned, checkoutAvailable, onClose}: UpgradeRequestModalProps) {
  const { lang } = useLanguage()
  const es = lang === 'es'
  const router = useRouter()
  const refresh = useCallback(() => router.refresh(), [router])
  const quote = item ? quoteUpgrade(owned.networks, owned.powers, item) : null
  const text = itemCopy(item,lang)
  return (
    <Modal open={item !== null} onClose={onClose} title={text.title} accent="cyan"
      description={es ? 'Tu licencia sigue activa. La mejora se agrega cuando se confirma el pago.' : 'Your license stays active. The upgrade is added after payment confirmation.'}
      footer={<NeonButton tone="ghost" onClick={onClose}>{es ? 'Cerrar' : 'Close'}</NeonButton>}>
      {item && checkoutAvailable ? (
        <NowPaymentsCheckout key={item.kind + item.id} purchase={{upgrade:item}} purpose="upgrade"
          price={quote?.available ? quote.price : 0} renewal={quote?.available ? quote.renewal : 0}
          ready={Boolean(quote?.available)} onActivated={refresh}
          unavailableReason={es ? 'Esta mejora requiere una cotización. Consultá con soporte.' : 'Contact support for a quote for this upgrade.'} />
      ) : <p role="status">{es ? 'Los pagos no están disponibles en este momento.' : 'Payments are temporarily unavailable.'}</p>}
    </Modal>
  )
}
