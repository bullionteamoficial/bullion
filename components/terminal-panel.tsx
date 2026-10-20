'use client'

import { ChevronDown, Terminal } from 'lucide-react'
import { memo, useEffect, useRef, useState } from 'react'

import { TONE_TEXT, cn, formatTime } from '@/lib/utils'
import type { TerminalLine } from '@/lib/types'

interface TerminalPanelProps {
  lines: TerminalLine[]
  isRunning: boolean
}

const TerminalRow = memo(function TerminalRow({ line }: { line: TerminalLine }) {
  return (
    <div className="animate-line-in flex gap-3 leading-relaxed">
      <span className="shrink-0 text-dim/60 tabular-nums">{formatTime(line.timestamp)}</span>
      <span className={cn('min-w-0 break-words', TONE_TEXT[line.tone])}>{line.text}</span>
    </div>
  )
})

export function TerminalPanel({ lines, isRunning }: TerminalPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const stickRef = useRef(true)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const el = scrollRef.current
    if (el && stickRef.current) el.scrollTop = el.scrollHeight
  }, [lines])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      if (stickRef.current) el.scrollTop = el.scrollHeight
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  function handleScroll() {
    const el = scrollRef.current
    if (!el) return
    stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48
  }

  return (
    <section
      aria-labelledby="terminal-title"
      className="dashboard-card glass-panel animate-enter overflow-hidden [--panel-accent:var(--bullion-cyan)]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5 sm:px-4 sm:py-3">
        <h2
          id="terminal-title"
          className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold tracking-[0.12em] text-neon-cyan sm:tracking-[0.18em]"
        >
          <Terminal className="size-4" aria-hidden="true" />
          PROCESS TERMINAL
        </h2>
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-dim">
          <span className="whitespace-nowrap tabular-nums">
            {lines.length}
            <span className="hidden sm:inline"> LÍNEAS</span>
            <span className="sr-only sm:hidden"> líneas</span>
          </span>
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-controls="terminal-log"
            className="-my-2 flex min-h-11 items-center gap-1 rounded-md px-2 font-semibold tracking-widest text-neon-cyan sm:hidden"
          >
            {expanded ? 'CONTRAER' : 'EXPANDIR'}
            <ChevronDown className={cn('size-3.5 transition-transform', expanded && 'rotate-180')} aria-hidden="true" />
          </button>
          <span
            className="led"
            data-pulse={isRunning}
            style={{ ['--led-color' as string]: isRunning ? 'var(--bullion-green)' : '#475569' }}
            aria-hidden="true"
          />
        </div>
      </header>
      <div
        id="terminal-log"
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-label="Registro de actividad del sistema"
        tabIndex={0}
        className={cn(
          'dashboard-terminal scroll-smooth space-y-0.5 overflow-y-auto bg-black/45 p-3 text-xs sm:h-80 sm:p-4',
          expanded ? 'h-72' : 'h-32',
        )}
      >
        {lines.map((line) => (
          <TerminalRow key={line.id} line={line} />
        ))}
        <div className="flex gap-3">
          <span className="text-dim/60">--:--:--</span>
          <span className="animate-cursor text-neon-cyan" aria-hidden="true">
            █
          </span>
        </div>
      </div>
    </section>
  )
}
