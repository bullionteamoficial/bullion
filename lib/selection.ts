'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { MULTI_CHAIN_PRICE, NETWORKS, PLAN_PRICE, POWER_X2_PRICE, POWER_MULTIPLIERS, TELEGRAM_URL } from '@/lib/content'

export type NetworkChoice = (typeof NETWORKS)[number]['symbol'] | 'MULTI'
export type PowerChoice = (typeof POWER_MULTIPLIERS)[number]

export type Selection = {
  networks: NetworkChoice[]
  powers: PowerChoice[]
}

const STORAGE_KEY = 'bullion:selection:v1'
const EMPTY: Selection = { networks: [], powers: [] }
const NETWORK_SYMBOLS: readonly string[] = [...NETWORKS.map((n) => n.symbol), 'MULTI']

let current: Selection = EMPTY
let loaded = false
const listeners = new Set<() => void>()

function parse(raw: string | null): Selection {
  if (!raw) return EMPTY
  try {
    const data = JSON.parse(raw) as Partial<Selection>
    const networks = (Array.isArray(data.networks) ? data.networks : []).filter((n): n is NetworkChoice =>
      NETWORK_SYMBOLS.includes(n),
    )
    const powers = (Array.isArray(data.powers) ? data.powers : []).filter((p): p is PowerChoice =>
      (POWER_MULTIPLIERS as readonly string[]).includes(p),
    )
    if (networks.includes('MULTI')) return { networks: ['MULTI'], powers }
    return { networks, powers }
  } catch {
    return EMPTY
  }
}

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    current = parse(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    current = EMPTY
  }
}

function notify() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return
    current = parse(event.newValue)
    notify()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function getSnapshot() {
  load()
  return current
}

function getServerSnapshot() {
  return EMPTY
}

function write(next: Selection) {
  current = next
  try {
    if (next.networks.length === 0 && next.powers.length === 0) window.localStorage.removeItem(STORAGE_KEY)
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage can be unavailable (private mode); the selection still works for this session.
  }
  notify()
}

export function useSelection() {
  const selection = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const toggleNetwork = useCallback((choice: NetworkChoice) => {
    const s = getSnapshot()
    if (choice === 'MULTI') {
      write({ ...s, networks: s.networks.includes('MULTI') ? [] : ['MULTI'] })
      return
    }
    const rest = s.networks.filter((n) => n !== 'MULTI')
    write({ ...s, networks: rest.includes(choice) ? rest.filter((n) => n !== choice) : [...rest, choice] })
  }, [])

  const togglePower = useCallback((power: PowerChoice) => {
    const s = getSnapshot()
    write({ ...s, powers: s.powers.includes(power) ? s.powers.filter((p) => p !== power) : [...s.powers, power] })
  }, [])

  const clear = useCallback(() => write(EMPTY), [])

  return { selection, toggleNetwork, togglePower, clear }
}

export function hasSelection(selection: Selection) {
  return selection.networks.length > 0 || selection.powers.length > 0
}

export function networkTotal(selection: Selection) {
  if (selection.networks.includes('MULTI')) return MULTI_CHAIN_PRICE
  return selection.networks.length * PLAN_PRICE
}

export function sortPowers(powers: readonly PowerChoice[]) {
  return POWER_MULTIPLIERS.filter((p) => powers.includes(p))
}

export function sortNetworks(networks: readonly NetworkChoice[]) {
  const order = NETWORKS.map((n) => n.symbol as NetworkChoice)
  return order.filter((n) => networks.includes(n))
}

export function selectionFromPersistedRequest(networks: readonly string[], powers: readonly number[]): Selection {
  const normalizedNetworks = NETWORKS.map((network) => network.symbol).filter((network) => networks.includes(network)) as NetworkChoice[]
  const isMultiChain = normalizedNetworks.length === NETWORKS.length
  const normalizedPowers = POWER_MULTIPLIERS.filter((power) => powers.includes(Number(power.slice(1))))
  return {
    networks: isMultiChain ? ['MULTI'] : normalizedNetworks,
    powers: normalizedPowers,
  }
}

type MessageLabels = {
  intro: string
  networks: string
  powers: string
  powersNone: string
  multi: string
  email: string
  total: string
  pending?: string
}

export function buildTelegramMessage(selection: Selection, labels: MessageLabels, email?: string | null) {
  const lines = [labels.intro]
  if (selection.networks.length > 0) {
    const names = selection.networks.includes('MULTI')
      ? labels.multi
      : sortNetworks(selection.networks).join(', ')
    const powers = sortPowers(selection.powers)
    const hasQuotedPower = powers.some((power) => power !== 'x2')
    const monthly = networkTotal(selection) + (selection.powers.includes('x2') ? POWER_X2_PRICE : 0)
    lines.push(`${labels.networks}: ${names}`)
    lines.push(`${labels.powers}: ${powers.length > 0 ? `x1 + ${powers.join(', ')}` : labels.powersNone}`)
    lines.push(`${labels.total}: ${hasQuotedPower ? labels.pending ?? 'price on request' : `USD ${monthly}`}`)
  } else {
    lines.push(`${labels.powers}: ${labels.powersNone}`)
  }
  if (email) lines.push(`${labels.email}: ${email}`)
  return lines.join('\n')
}

export function buildTelegramLink(selection: Selection, labels: MessageLabels, email?: string | null) {
  return `${TELEGRAM_URL}?text=${encodeURIComponent(buildTelegramMessage(selection, labels, email))}`
}
