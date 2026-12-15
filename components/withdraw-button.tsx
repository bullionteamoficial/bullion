'use client'

import { ArrowUpRight, Loader2 } from 'lucide-react'

import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

interface WithdrawButtonProps {
  onClick: () => void
  disabled?: boolean
  loading?: boolean
  /** Explains why the action is unavailable; exposed as the native tooltip. */
  disabledReason?: string
  className?: string
}

export function WithdrawButton({ onClick, disabled = false, loading = false, disabledReason, className }: WithdrawButtonProps) {
  const inactive = disabled || loading
  const { lang } = useLanguage()

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={inactive}
      aria-busy={loading}
      title={disabled ? disabledReason : undefined}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-gold px-4 text-xs font-bold uppercase tracking-[0.14em] text-black transition-[background-color,transform,opacity] duration-200 hover:bg-gold-light active:scale-[0.97] active:bg-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:text-dim/70 motion-reduce:transform-none',
        loading && 'disabled:bg-gold/60 disabled:text-black/70',
        className,
      )}
    >
      {loading ? (
        <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      ) : (
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      )}
      <span>{lang === 'es' ? 'Práctica de retiro' : 'Withdrawal practice'}</span>
    </button>
  )
}
