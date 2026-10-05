import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export { ACCENT_TEXT, ACCENT_PANEL, TONE_TEXT, STATUS_LABEL, STATUS_BADGE, formatUsd, formatClock, formatCount, formatTime, formatDateTime, maskId, shortId } from './dashboard-utils'
export type { Accent, EventStatus, TerminalTone } from './types'
