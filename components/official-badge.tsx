'use client'

import { Fragment, type ReactNode } from 'react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

const LABEL = {
  es: 'Contacto oficial de BULLION',
  en: 'Official BULLION contact',
} as const

const POINTS = 16
const SEAL_PATH = `M${Array.from({ length: POINTS * 2 }, (_, i) => {
  const radius = i % 2 === 0 ? 11 : 9
  const angle = (Math.PI * i) / POINTS - Math.PI / 2
  return `${(12 + radius * Math.cos(angle)).toFixed(2)} ${(12 + radius * Math.sin(angle)).toFixed(2)}`
}).join('L')}Z`

type OfficialBadgeProps = {
  className?: string
  /** Disable the tab stop when the badge sits inside a link, button or summary. */
  focusable?: boolean
}

export function OfficialBadge({ className, focusable = true }: OfficialBadgeProps) {
  const { lang } = useLanguage()
  const label = LABEL[lang]

  return (
    <span
      role="img"
      aria-label={label}
      tabIndex={focusable ? 0 : undefined}
      className={cn(
        'group/badge relative ml-[0.3em] inline-block size-[0.92em] shrink-0 cursor-help rounded-full align-[-0.12em] outline-none focus-visible:ring-2 focus-visible:ring-[#3897f0]/60',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="block size-full">
        <path d={SEAL_PATH} fill="#3897f0" stroke="#3897f0" strokeWidth="1" strokeLinejoin="round" />
        <path d="M7.4 12.6l3.2 3.2 6-6.4" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-background px-2 py-1 text-[11px] font-medium not-italic leading-none tracking-normal text-foreground opacity-0 shadow-lg transition-opacity [-webkit-text-fill-color:currentColor] sm:block group-hover/badge:opacity-100 group-focus/badge:opacity-100"
      >
        {label}
      </span>
    </span>
  )
}

const NAME_PATTERN = /(@?bullionteam)/gi

export function OfficialText({ children, focusable = true }: { children: ReactNode; focusable?: boolean }) {
  if (typeof children !== 'string' || !/bullionteam/i.test(children)) return <>{children}</>

  return (
    <span>
      {children.split(NAME_PATTERN).map((part, index) =>
        index % 2 === 1 ? (
          <Fragment key={index}>
            {part}
            <OfficialBadge focusable={focusable} />
          </Fragment>
        ) : (
          part
        ),
      )}
    </span>
  )
}
