import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

import type { Accent, EventStatus, TerminalTone } from '@/lib/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const ACCENT_TEXT: Record<Accent, string> = {
  cyan: 'text-neon-cyan',
  green: 'text-neon-green',
  amber: 'text-neon-amber',
  red: 'text-neon-red',
  purple: 'text-neon-purple',
}

export const ACCENT_PANEL: Record<Accent, string> = {
  cyan: '[--panel-accent:var(--bullion-cyan)]',
  green: '[--panel-accent:var(--bullion-green)]',
  amber: '[--panel-accent:var(--bullion-amber)]',
  red: '[--panel-accent:var(--bullion-red)]',
  purple: '[--panel-accent:var(--bullion-purple)]',
}

export const TONE_TEXT: Record<TerminalTone, string> = {
  cyan: 'text-neon-cyan',
  green: 'text-neon-green',
  amber: 'text-neon-amber',
  red: 'text-neon-red',
  slate: 'text-dim',
}

export const STATUS_LABEL: Record<EventStatus, string> = {
  QUEUED: 'EN COLA',
  PROCESSING: 'PROCESANDO',
  VERIFIED: 'VERIFICADO',
  REJECTED: 'RECHAZADO',
}

export const STATUS_BADGE: Record<EventStatus, string> = {
  QUEUED: 'border-neon-amber/40 bg-neon-amber/10 text-neon-amber',
  PROCESSING: 'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan',
  VERIFIED: 'border-neon-green/40 bg-neon-green/10 text-neon-green',
  REJECTED: 'border-neon-red/40 bg-neon-red/10 text-neon-red',
}

export function formatUsd(value: number): string {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(safe / 3600)
  const m = Math.floor((safe % 3600) / 60)
  const s = safe % 60
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':')
}

export function formatCount(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(7, '0')
}

export function formatTime(timestamp: number | null): string {
  if (timestamp === null) return '--:--:--'
  return new Date(timestamp).toLocaleTimeString('es-ES', { hour12: false })
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('es-ES', { hour12: false })
}

export function maskId(id: string): string {
  return `${id.slice(0, 10)}••••${id.slice(10)}`
}

export function shortId(id: string): string {
  return id.slice(0, 8)
}
