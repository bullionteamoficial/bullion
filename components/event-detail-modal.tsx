'use client'

import { Copy } from 'lucide-react'
import { useEffect, useState } from 'react'

import { useLanguage } from '@/components/language-provider'
import { Modal } from '@/components/modal'
import { NeonButton } from '@/components/neon-button'
import { CATEGORIES, formatAmount } from '@/lib/simulation'
import type { SimEvent } from '@/lib/types'
import { STATUS_BADGE, STATUS_LABEL, cn, formatDateTime, formatUsd } from '@/lib/utils'

interface EventDetailModalProps {
  event: SimEvent | null
  onClose: () => void
}

export function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  const { lang } = useLanguage()
  const [copied, setCopied] = useState(false)
  const statusLabels = lang === 'es'
    ? { QUEUED: 'EN COLA', PROCESSING: 'PROCESANDO', VERIFIED: 'VERIFICADO', REJECTED: 'RECHAZADO' }
    : STATUS_LABEL
  const eventId = event?.id

  useEffect(() => {
    setCopied(false)
  }, [eventId])

  async function copyId() {
    if (!event) return
    try {
      await navigator.clipboard.writeText(event.id)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const rows = event
    ? [
        { label: lang === 'es' ? 'Categoría' : 'Category', value: event.category },
        { label: 'HIT ID', value: event.id },
        { label: lang === 'es' ? 'Marca de tiempo' : 'Timestamp', value: formatDateTime(event.timestamp) },
        { label: lang === 'es' ? 'Cantidad' : 'Amount', value: formatAmount(event.amount, event.category) },
        { label: lang === 'es' ? 'Valor' : 'Value', value: formatUsd(event.value) },
      ]
    : []

  return (
    <Modal
      open={event !== null}
      onClose={onClose}
      title={lang === 'es' ? 'Detalles del HIT' : 'HIT details'}
      accent="cyan"
      footer={
        <>
          <NeonButton tone="ghost" onClick={onClose}>
            {lang === 'es' ? 'Cerrar' : 'Close'}
          </NeonButton>
          <NeonButton tone="cyan" onClick={copyId}>
            <Copy className="size-3.5" aria-hidden="true" />
            {copied ? (lang === 'es' ? 'Copiado' : 'Copied') : (lang === 'es' ? 'Copiar ID' : 'Copy ID')}
          </NeonButton>
        </>
      }
    >
      {event ? (
        <div className="space-y-4">
          <dl className="space-y-2">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-4 border-b border-white/5 pb-2 text-xs"
              >
                <dt className="uppercase tracking-widest text-dim">{row.label}</dt>
                <dd
                  className="break-all text-right font-semibold tabular-nums"
                  style={
                    row.value === event.category
                      ? { color: CATEGORIES[event.category].colorVar }
                      : undefined
                  }
                >
                  {row.value}
                </dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 text-xs">
              <dt className="uppercase tracking-widest text-dim">{lang === 'es' ? 'Estado del proceso' : 'Process status'}</dt>
              <dd>
                <span
                  className={cn(
                    'rounded border px-2 py-0.5 text-[10px] font-bold tracking-widest',
                    STATUS_BADGE[event.status],
                  )}
                >
                  {statusLabels[event.status]}
                </span>
              </dd>
            </div>
          </dl>
        </div>
      ) : null}
    </Modal>
  )
}
