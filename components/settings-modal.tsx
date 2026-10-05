'use client'

import { Trash2 } from 'lucide-react'

import { Modal } from '@/components/modal'
import { NeonButton } from '@/components/neon-button'
import { cn } from '@/lib/utils'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
  soundEnabled: boolean
  onSoundChange: (enabled: boolean) => void
  onClearData: () => void
}

export function SettingsModal({
  open,
  onClose,
  soundEnabled,
  onSoundChange,
  onClearData,
}: SettingsModalProps) {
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
