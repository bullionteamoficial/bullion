'use client'

import { ChevronDown } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface MobileDisclosureProps {
  title: string
  summary?: string
  /** Renders only below the `sm` breakpoint and is omitted on desktop. */
  mobileOnly?: boolean
  /** Optional controlled state; when omitted the disclosure manages itself. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}

/**
 * Collapsible row for small screens. From `sm` upwards the wrapper is
 * `display: contents`, so the children keep their original desktop layout.
 */
export function MobileDisclosure({
  title,
  summary,
  mobileOnly = false,
  open: controlledOpen,
  onOpenChange,
  children,
}: MobileDisclosureProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen
  const panelId = useId()

  function toggle() {
    const next = !open
    if (controlledOpen === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }

  return (
    <div className={mobileOnly ? 'sm:hidden' : 'sm:contents'}>
      <div className="border-t border-white/[0.07] sm:hidden">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex min-h-12 w-full items-center justify-between gap-3 py-3 text-left"
        >
          <span className="text-sm font-medium text-ink">{title}</span>
          <span className="flex min-w-0 items-center gap-2 text-xs tabular-nums text-dim">
            {summary ? <span className="truncate">{summary}</span> : null}
            <ChevronDown
              className={cn('size-4 shrink-0 transition-transform duration-200', open && 'rotate-180')}
              aria-hidden="true"
            />
          </span>
        </button>
      </div>
      <div id={panelId} className={cn(
        open ? 'block pb-[calc(8rem+env(safe-area-inset-bottom))] sm:pb-4' : 'hidden',
        !mobileOnly && 'sm:contents',
      )}>
        {children}
      </div>
    </div>
  )
}
