import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const neonButton = cva(
  'min-h-11 rounded-md border font-mono font-semibold uppercase tracking-[0.12em] transition-all duration-200 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:border-current focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,currentColor_25%,transparent)] motion-reduce:transform-none disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none',
  {
    variants: {
      tone: {
        cyan: 'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan hover:border-neon-cyan/70 hover:bg-neon-cyan/20 hover:shadow-[0_0_20px_-6px_var(--bullion-cyan)]',
        green:
          'border-neon-green/40 bg-neon-green/10 text-neon-green hover:border-neon-green/70 hover:bg-neon-green/20 hover:shadow-[0_0_20px_-6px_var(--bullion-green)]',
        amber:
          'border-neon-amber/40 bg-neon-amber/10 text-neon-amber hover:border-neon-amber/70 hover:bg-neon-amber/20 hover:shadow-[0_0_20px_-6px_var(--bullion-amber)]',
        red: 'border-neon-red/40 bg-neon-red/10 text-neon-red hover:border-neon-red/70 hover:bg-neon-red/20 hover:shadow-[0_0_20px_-6px_var(--bullion-red)]',
        purple:
          'border-neon-purple/50 bg-neon-purple/10 text-[#c27bff] hover:border-neon-purple/80 hover:bg-neon-purple/20 hover:shadow-[0_0_20px_-6px_var(--bullion-purple)]',
        ghost:
          'border-white/10 bg-white/[0.03] text-dim hover:border-white/25 hover:bg-white/[0.07] hover:text-ink',
      },
      size: {
        md: 'px-4 text-xs',
        sm: 'px-3 text-[11px] sm:min-h-9',
        lg: 'px-5 text-sm',
      },
    },
    defaultVariants: { tone: 'cyan', size: 'md' },
  },
)

type NeonButtonProps = Omit<ComponentProps<typeof Button>, 'variant' | 'size'> &
  VariantProps<typeof neonButton>

export function NeonButton({ tone, size, className, ...props }: NeonButtonProps) {
  return (
    <Button
      variant="ghost"
      size="default"
      className={cn(neonButton({ tone, size }), className)}
      {...props}
    />
  )
}
