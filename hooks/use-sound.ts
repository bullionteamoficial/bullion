'use client'

import { useCallback, useEffect, useRef } from 'react'

export type SoundKind = 'start' | 'pause' | 'reset' | 'event' | 'error' | 'toggle'

interface Tone {
  freq: number
  at: number
  duration: number
  type: OscillatorType
  gain: number
}

const PRESETS: Record<SoundKind, Tone[]> = {
  start: [
    { freq: 440, at: 0, duration: 0.09, type: 'sine', gain: 0.06 },
    { freq: 660, at: 0.09, duration: 0.09, type: 'sine', gain: 0.06 },
    { freq: 880, at: 0.18, duration: 0.14, type: 'sine', gain: 0.06 },
  ],
  pause: [
    { freq: 660, at: 0, duration: 0.09, type: 'triangle', gain: 0.06 },
    { freq: 440, at: 0.09, duration: 0.12, type: 'triangle', gain: 0.06 },
  ],
  reset: [
    { freq: 330, at: 0, duration: 0.1, type: 'sawtooth', gain: 0.04 },
    { freq: 220, at: 0.1, duration: 0.1, type: 'sawtooth', gain: 0.04 },
    { freq: 110, at: 0.2, duration: 0.18, type: 'sawtooth', gain: 0.04 },
  ],
  event: [{ freq: 1180, at: 0, duration: 0.05, type: 'sine', gain: 0.03 }],
  error: [
    { freq: 170, at: 0, duration: 0.14, type: 'square', gain: 0.04 },
    { freq: 140, at: 0.16, duration: 0.18, type: 'square', gain: 0.04 },
  ],
  toggle: [{ freq: 880, at: 0, duration: 0.08, type: 'sine', gain: 0.05 }],
}

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext }

export function useSound(enabled: boolean) {
  const contextRef = useRef<AudioContext | null>(null)
  const lastEventAtRef = useRef(0)

  useEffect(() => {
    return () => {
      void contextRef.current?.close()
      contextRef.current = null
    }
  }, [])

  const play = useCallback(
    (kind: SoundKind, options?: { force?: boolean }) => {
      if (!enabled && !options?.force) return
      if (typeof window === 'undefined') return

      if (kind === 'event') {
        const now = performance.now()
        if (now - lastEventAtRef.current < 120) return
        lastEventAtRef.current = now
      }

      try {
        if (!contextRef.current) {
          const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext
          if (!Ctor) return
          contextRef.current = new Ctor()
        }
        const ctx = contextRef.current
        if (ctx.state === 'suspended') void ctx.resume()

        const base = ctx.currentTime
        for (const tone of PRESETS[kind]) {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          const start = base + tone.at
          osc.type = tone.type
          osc.frequency.setValueAtTime(tone.freq, start)
          gain.gain.setValueAtTime(0.0001, start)
          gain.gain.exponentialRampToValueAtTime(tone.gain, start + 0.01)
          gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.duration)
          osc.connect(gain).connect(ctx.destination)
          osc.start(start)
          osc.stop(start + tone.duration + 0.02)
        }
      } catch {
        // Web Audio no disponible: el sonido es opcional.
      }
    },
    [enabled],
  )

  return { play }
}
