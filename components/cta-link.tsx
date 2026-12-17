'use client'

import Link from 'next/link'
import { trackCta, type CtaEvent } from '@/lib/analytics'

type CtaLinkProps = {
  href: string
  event: CtaEvent
  location: string
  variant?: 'gold' | 'ghost' | 'text'
  external?: boolean
  className?: string
  children: React.ReactNode
}

const variants = {
  gold: 'btn-gold rounded-full px-6 py-3 text-sm font-semibold',
  ghost: 'btn-ghost rounded-full px-6 py-3 text-sm font-medium text-foreground',
  text: 'text-sm font-medium text-gold transition-colors hover:text-gold-light',
}

export function CtaLink({ href, event, location, variant = 'gold', external, className = '', children }: CtaLinkProps) {
  const classes = `group inline-flex min-h-11 items-center justify-center gap-2 ${variants[variant]} ${className}`
  const onClick = () => trackCta(event, location)

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={classes}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} onClick={onClick} className={classes}>
      {children}
    </Link>
  )
}
