export type InstallMode = 'installed' | 'prompt' | 'ios' | 'unavailable'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type Snapshot = { mode: InstallMode }

const SERVER_SNAPSHOT: Snapshot = { mode: 'unavailable' }

let deferredPrompt: BeforeInstallPromptEvent | null = null
let installed = false
let started = false
let snapshot: Snapshot = SERVER_SNAPSHOT
const listeners = new Set<() => void>()

function isStandalone() {
  if (typeof window === 'undefined') return false
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches
}

function isIos() {
  if (typeof navigator === 'undefined') return false
  const iDevice = /iphone|ipad|ipod/i.test(navigator.userAgent)
  const iPadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  return iDevice || iPadOs
}

function computeMode(): InstallMode {
  if (installed || isStandalone()) return 'installed'
  if (deferredPrompt) return 'prompt'
  if (isIos()) return 'ios'
  return 'unavailable'
}

function emit() {
  const mode = computeMode()
  if (mode !== snapshot.mode) snapshot = { mode }
  listeners.forEach((listener) => listener())
}

// Must run as early as possible: browsers fire beforeinstallprompt only once per page load.
export function startInstallTracking() {
  if (started || typeof window === 'undefined') return
  started = true

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as BeforeInstallPromptEvent
    emit()
  })
  window.addEventListener('appinstalled', () => {
    installed = true
    deferredPrompt = null
    emit()
  })
  window.matchMedia('(display-mode: standalone)').addEventListener('change', emit)
  emit()
}

export function subscribeInstall(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getInstallSnapshot() {
  return snapshot
}

export function getServerInstallSnapshot() {
  return SERVER_SNAPSHOT
}

export async function promptInstall() {
  const event = deferredPrompt
  if (!event) return false
  deferredPrompt = null
  try {
    await event.prompt()
    const choice = await event.userChoice
    return choice.outcome === 'accepted'
  } finally {
    emit()
  }
}
