'use client'

import { useEffect, useRef } from 'react'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  alpha: number
  phase: number
  speed: number
}

/**
 * Slow gold dust drifting behind the hero artwork, with fine constellation
 * lines between nearby points. Uses a single lightweight canvas and pauses
 * when off-screen or when the visitor prefers reduced motion.
 */
export function GoldDust({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let particles: Particle[] = []
    let raf = 0
    let active = true
    let last = 0
    let visible = true
    let ticking = false

    const seed = () => {
      const count = width < 480 ? 20 : 34
      particles = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 5,
        vy: -(4 + Math.random() * 9),
        r: 0.5 + Math.random() * 1.45,
        alpha: 0.22 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.9,
      }))
    }

    const paint = (time: number) => {
      raf = 0
      if (!active) return
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0.016
      last = time
      ctx.clearRect(0, 0, width, height)

      const motion = !reduce.matches
      for (const p of particles) {
        if (motion) {
          p.x += p.vx * dt
          p.y += p.vy * dt
          if (p.y < -12) {
            p.y = height + 12
            p.x = Math.random() * width
          }
          if (p.x < -14) p.x = width + 14
          if (p.x > width + 14) p.x = -14
        }
      }

      // Hairline constellation links.
      ctx.lineWidth = 0.6
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const limit = width < 480 ? 78 : 112
          if (dist < limit) {
            const opacity = (1 - dist / limit) * 0.14
            ctx.strokeStyle = `rgba(214, 175, 98, ${opacity.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      for (const p of particles) {
        const twinkle = 0.72 + 0.28 * Math.sin(time * 0.0011 * p.speed + p.phase)
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5)
        gradient.addColorStop(0, `rgba(247, 231, 182, ${(p.alpha * twinkle).toFixed(3)})`)
        gradient.addColorStop(0.42, `rgba(214, 175, 98, ${(p.alpha * twinkle * 0.42).toFixed(3)})`)
        gradient.addColorStop(1, 'rgba(214, 175, 98, 0)')
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2)
        ctx.fill()
      }

      if (motion && visible && !document.hidden) raf = window.requestAnimationFrame(paint)
    }

    const kick = () => {
      if (!ticking) {
        ticking = true
        window.requestAnimationFrame(() => {
          ticking = false
          if (!raf) raf = window.requestAnimationFrame(paint)
        })
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed()
      last = 0
      kick()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) kick()
    })
    intersectionObserver.observe(canvas)
    const onVisibility = () => {
      if (!document.hidden) kick()
    }
    const onMotion = () => {
      kick()
    }
    document.addEventListener('visibilitychange', onVisibility)
    reduce.addEventListener('change', onMotion)
    resize()

    return () => {
      active = false
      if (raf) window.cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      reduce.removeEventListener('change', onMotion)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none block size-full ${className}`} />
}
