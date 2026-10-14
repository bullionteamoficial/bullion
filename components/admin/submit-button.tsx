'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'

type Tone = 'gold' | 'ghost' | 'danger'

const TONES: Record<Tone, string> = {
  gold: 'btn-gold',
  ghost: 'btn-ghost',
  danger: 'rounded-lg border border-red-400/40 bg-red-400/10 text-red-300 hover:bg-red-400/20',
}

export function SubmitButton({
  children,
  pendingLabel = 'Guardando…',
  tone = 'gold',
  name,
  value,
}: {
  children: React.ReactNode
  pendingLabel?: string
  tone?: Tone
  name?: string
  value?: string
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={`${TONES[tone]} rounded-lg px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {pending ? pendingLabel : children}
    </button>
  )
}

export function ConfirmSubmit({
  children,
  prompt,
  confirmLabel,
  tone = 'danger',
}: {
  children: React.ReactNode
  prompt: string
  confirmLabel: string
  tone?: Tone
}) {
  const [armed, setArmed] = useState(false)
  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        className={`${TONES[tone]} rounded-lg px-5 py-2.5 text-sm font-semibold`}
      >
        {children}
      </button>
    )
  }
  return (
    <div role="alertdialog" aria-label={prompt} className="flex flex-wrap items-center gap-3 rounded-xl border border-red-400/30 bg-red-400/5 p-3">
      <p className="text-sm text-foreground">{prompt}</p>
      <SubmitButton tone={tone} pendingLabel="Procesando…">
        {confirmLabel}
      </SubmitButton>
      <button type="button" onClick={() => setArmed(false)} className="btn-ghost rounded-lg px-4 py-2.5 text-sm">
        Cancelar
      </button>
    </div>
  )
}
