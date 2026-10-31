'use client'

import { ChevronDown, CircleDollarSign, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { Modal } from '@/components/modal'
import { NeonButton } from '@/components/neon-button'
import { cn } from '@/lib/utils'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
  soundEnabled: boolean
  onSoundChange: (enabled: boolean) => void
  recordingEnabled?: boolean
  recordingValue?: number
  onRecordingValueChange?: (value: number) => void
  onClearData: () => void
}

export function SettingsModal({
  open,
  onClose,
  soundEnabled,
  onSoundChange,
  recordingEnabled = false,
  recordingValue = 0,
  onRecordingValueChange,
  onClearData,
}: SettingsModalProps) {
  const [recordingInput, setRecordingInput] = useState(recordingValue.toFixed(2))
  const [recordingApplied, setRecordingApplied] = useState(false)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (open && !wasOpen.current && recordingEnabled) {
      setRecordingInput(recordingValue.toFixed(2))
      setRecordingApplied(false)
    }
    wasOpen.current = open
  }, [open, recordingEnabled, recordingValue])

  const parsedRecordingValue = Number(recordingInput)
  const recordingInputValid =
    /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(recordingInput) &&
    Number.isFinite(parsedRecordingValue) &&
    parsedRecordingValue >= 0
  const recordingPreview = useMemo(() => {
    if (!recordingInputValid) return 'Importe no válido'
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(parsedRecordingValue)
  }, [parsedRecordingValue, recordingInputValid])

  function applyRecordingValue() {
    if (!recordingInputValid || !onRecordingValueChange) return
    onRecordingValueChange(parsedRecordingValue)
    setRecordingApplied(true)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Configuración"
      description="Preferencias de la aplicación."
      accent="cyan"
      footer={
        <NeonButton tone="ghost" onClick={onClose}>
          Cerrar
        </NeonButton>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink">
              Efectos de sonido
            </p>
            <p className="mt-0.5 text-[11px] text-dim">Tonos sintetizados en tu navegador.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label="Efectos de sonido"
            onClick={() => onSoundChange(!soundEnabled)}
            className="flex min-h-11 min-w-14 items-center justify-center"
          >
            <span
              className={cn(
                'relative h-6 w-11 rounded-full border transition-colors',
                soundEnabled
                  ? 'border-neon-green/60 bg-neon-green/20'
                  : 'border-white/15 bg-white/5',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 size-4.5 rounded-full transition-all',
                  soundEnabled
                    ? 'left-5 bg-neon-green shadow-[0_0_10px_var(--bullion-green)]'
                    : 'left-0.5 bg-slate-500',
                )}
              />
            </span>
          </button>
        </div>

        {recordingEnabled ? (
          <details className="group border-t border-white/10 pt-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-gold/60 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg border border-gold/25 bg-gold/[0.08] text-gold">
                  <CircleDollarSign className="size-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-widest text-ink">
                    Opciones de grabación
                  </span>
                  <span className="mt-0.5 block text-[11px] text-dim">Configuración local de este dispositivo.</span>
                </span>
              </span>
              <ChevronDown className="size-4 text-dim transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>

            <div className="mt-4 space-y-4 rounded-xl border border-gold/20 bg-black/25 p-4">
              <div>
                <label htmlFor="recording-initial-value" className="text-[10px] font-semibold uppercase tracking-widest text-dim">
                  Valor acumulado inicial (USD)
                </label>
                <input
                  id="recording-initial-value"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={recordingInput}
                  onChange={(event) => {
                    setRecordingInput(event.target.value)
                    setRecordingApplied(false)
                  }}
                  className="mt-2 min-h-11 w-full rounded-lg border border-white/10 bg-black/35 px-3 font-mono text-sm tabular-nums text-ink outline-none transition-colors placeholder:text-dim focus:border-gold/55 focus:ring-2 focus:ring-gold/15"
                />
              </div>
              <div className="rounded-lg border border-gold/15 bg-gold/[0.05] px-3 py-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-dim">Vista previa</p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-gold">{recordingPreview}</p>
              </div>
              {recordingApplied ? (
                <p role="status" className="text-[11px] text-neon-green">Valor aplicado en este dispositivo.</p>
              ) : null}
              <NeonButton
                tone="amber"
                size="sm"
                onClick={applyRecordingValue}
                disabled={!recordingInputValid || !onRecordingValueChange}
              >
                Aplicar valor de grabación
              </NeonButton>
            </div>
          </details>
        ) : null}

        <div className="border-t border-white/10 pt-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink">
            Datos locales
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-dim">
            Borra el historial, los contadores y la sesión guardados en este navegador.
          </p>
          <NeonButton tone="red" size="sm" className="mt-3" onClick={onClearData}>
            <Trash2 className="size-3.5" aria-hidden="true" />
            Borrar datos
          </NeonButton>
        </div>

        <dl className="grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-[10px] uppercase tracking-widest">
          {[
            ['Application', 'v1.0'],
            ['Environment', 'Local'],
            ['Storage', 'Browser'],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-dim">{label}</dt>
              <dd className="mt-1 font-semibold text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Modal>
  )
}
