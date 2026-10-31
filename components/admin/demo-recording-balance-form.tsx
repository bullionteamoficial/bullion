'use client'

import { useMemo, useState } from 'react'
import { setDemoRecordingInitialValueAction } from '@/app/admin/actions'
import { fieldClass } from '@/components/admin/feedback'
import { SubmitButton } from '@/components/admin/submit-button'

const DECIMAL_PATTERN = /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/

function formatPreview(value: string) {
  if (!DECIMAL_PATTERN.test(value)) return 'Importe no válido'
  const amount = Number(value)
  if (!Number.isFinite(amount)) return `USD ${value}`
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function DemoRecordingBalanceForm({ userId, initialValue }: { userId: string; initialValue: string }) {
  const [value, setValue] = useState(initialValue)
  const preview = useMemo(() => formatPreview(value), [value])

  return (
    <form action={setDemoRecordingInitialValueAction} className="mt-5 space-y-4 border-t border-white/10 pt-5">
      <input type="hidden" name="userId" value={userId} />
      <div>
        <label htmlFor="demo-recording-initial-value" className="eyebrow">
          Valor acumulado inicial (USD)
        </label>
        <input
          id="demo-recording-initial-value"
          name="initialValue"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          required
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className={`${fieldClass} mt-2`}
        />
      </div>
      <div className="rounded-xl border border-gold/20 bg-gold/[0.06] px-4 py-3">
        <p className="eyebrow">Vista previa</p>
        <p className="mt-1 font-display text-2xl font-bold tabular-nums text-gold">{preview}</p>
      </div>
      <SubmitButton pendingLabel="Guardando saldo…">Guardar saldo de grabación</SubmitButton>
    </form>
  )
}
