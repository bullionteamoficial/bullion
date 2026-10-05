'use client'

import { Copy } from 'lucide-react'
import { useEffect, useState } from 'react'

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
  const [copied, setCopied] = useState(false)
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
        { label: 'Categoría', value: event.category },
        { label: 'ID de evento', value: event.id },
        { label: 'Marca de tiempo', value: formatDateTime(event.timestamp) },
        { label: 'Cantidad', value: formatAmount(event.amount, event.category) },
        { label: 'Valor', value: formatUsd(event.value) },
      ]
    : []

  return (
    <Modal
      open={event !== null}
      onClose={onClose}
      title="Event details"
      accent="cyan"
      footer={
        <>
          <NeonButton tone="ghost" onClick={onClose}>
            Cerrar
          </NeonButton>
          <NeonButton tone="cyan" onClick={copyId}>
            <Copy className="size-3.5" aria-hidden="true" />
            {copied ? 'Copiado' : 'Copiar ID'}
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
                    row.label === 'Categoría'
                      ? { color: CATEGORIES[event.category].colorVar }
                      : undefined
                  }
                >
                  {row.value}
                </dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 text-xs">
              <dt className="uppercase tracking-widest text-dim">Estado de proceso</dt>
              <dd>
                <span
                  className={cn(
                    'rounded border px-2 py-0.5 text-[10px] font-bold tracking-widest',
                    STATUS_BADGE[event.status],
                  )}
                >
                  {STATUS_LABEL[event.status]}
                </span>
              </dd>
            </div>
          </dl>
        </div>
      ) : null}
    </Modal>
  )
}
