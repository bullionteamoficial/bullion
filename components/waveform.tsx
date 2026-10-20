'use client'

import { useEffect, useRef } from 'react'

import type { SimulationStatus, SpeedMultiplier } from '@/lib/types'

interface WaveformProps {
  status: SimulationStatus
  speed: SpeedMultiplier
  quiet?: boolean
  className?: string
}

const IDLE_AMPLITUDE = 0.03
const RUNNING_AMPLITUDE = 0.78

export function Waveform({ status, speed, quiet = false, className }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phaseRef = useRef(0)
  const amplitudeRef = useRef(IDLE_AMPLITUDE)
  const sizeRef = useRef({ width: 0, height: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const styles = getComputedStyle(canvas)
    const cyan = styles.getPropertyValue('--bullion-cyan').trim() || '#00d7e9'
    const green = styles.getPropertyValue('--bullion-green').trim() || '#00ff66'
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const target = status === 'idle' ? IDLE_AMPLITUDE : RUNNING_AMPLITUDE

    function resize() {
      if (!canvas || !ctx) return
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sizeRef.current = { width: rect.width, height: rect.height }
    }

    function drawTrace(
      width: number,
      mid: number,
      height: number,
      color: string,
      phase: number,
      amp: number,
      shift: number,
      alpha: number,
    ) {
      if (!ctx) return
      ctx.beginPath()
      for (let x = 0; x <= width; x += 2) {
        const envelope = Math.sin((x / width) * Math.PI)
        const wave =
          0.6 * Math.sin(x * 0.022 + phase + shift) +
          0.3 * Math.sin(x * 0.058 - phase * 1.7) +
          0.1 * Math.sin(x * 0.13 + phase * 3)
        const y = mid + wave * amp * envelope * height * 0.42
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.globalAlpha = alpha
      ctx.strokeStyle = color
      ctx.lineWidth = quiet ? 1.25 : 1.6
      ctx.shadowColor = color
      ctx.shadowBlur = quiet ? 0 : 10
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.globalAlpha = 1
    }

    function draw() {
      if (!ctx) return
      const { width, height } = sizeRef.current
      if (width === 0 || height === 0) return
      ctx.clearRect(0, 0, width, height)

      ctx.strokeStyle = 'rgba(227, 189, 98, 0.07)'
      ctx.lineWidth = 1
      if (quiet) {
        const y = Math.round(height / 2) + 0.5
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      } else {
        for (let i = 1; i < 4; i += 1) {
          const y = Math.round((height / 4) * i) + 0.5
          ctx.beginPath()
          ctx.moveTo(0, y)
          ctx.lineTo(width, y)
          ctx.stroke()
        }
        for (let x = 0; x < width; x += 40) {
          ctx.beginPath()
          ctx.moveTo(x + 0.5, 0)
          ctx.lineTo(x + 0.5, height)
          ctx.stroke()
        }
      }

      const mid = height / 2
      drawTrace(width, mid, height, cyan, phaseRef.current, amplitudeRef.current, 0, quiet ? 0.9 : 0.95)
      drawTrace(width, mid, height, green, phaseRef.current * 0.8, amplitudeRef.current * 0.6, 1.8, quiet ? 0.3 : 0.55)
    }

    resize()
    const observer = new ResizeObserver(() => {
      resize()
      draw()
    })
    observer.observe(canvas)

    if (reducedMotion) {
      amplitudeRef.current = target
      draw()
      return () => observer.disconnect()
    }

    let frame = 0
    let last = performance.now()

    function loop(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (status === 'running') {
        phaseRef.current += dt * speed * 2.4
        amplitudeRef.current += (target - amplitudeRef.current) * Math.min(1, dt * 4)
      } else if (status === 'idle') {
        amplitudeRef.current += (target - amplitudeRef.current) * Math.min(1, dt * 6)
      }
      draw()

      const settled = Math.abs(target - amplitudeRef.current) < 0.002
      if (status === 'running' || (status === 'idle' && !settled)) {
        frame = requestAnimationFrame(loop)
      }
    }
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [status, speed, quiet])

  return (
    <canvas
      ref={canvasRef}
      className={className ?? 'h-12 w-full sm:h-16 lg:h-28'}
      role="img"
      aria-label="Gráfica de carga del sistema"
    />
  )
}
