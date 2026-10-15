'use client'

import { Terminal } from 'lucide-react'
import { memo, useEffect, useRef } from 'react'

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

  useEffect(() => {
    const el = scrollRef.current
    if (el && stickRef.current) el.scrollTop = el.scrollHeight
  }, [lines])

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
      <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <h2
          id="terminal-title"
          className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-neon-cyan"
        >
          <Terminal className="size-4" aria-hidden="true" />
          PROCESS TERMINAL
        </h2>
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-dim">
          <span className="tabular-nums">{lines.length} LÍNEAS</span>
          <span
            className="led"
            data-pulse={isRunning}
            style={{ ['--led-color' as string]: isRunning ? 'var(--bullion-green)' : '#475569' }}
            aria-hidden="true"
          />
        </div>
      </header>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-label="Registro de actividad del sistema"
        tabIndex={0}
        className="dashboard-terminal h-64 scroll-smooth space-y-0.5 overflow-y-auto bg-black/45 p-4 text-xs sm:h-80"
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
