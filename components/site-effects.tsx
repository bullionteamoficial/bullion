'use client'

import { useEffect, useRef } from 'react'

/**
 * Public-site atmosphere layer: scroll progress, pointer aura, film grain and
 * a delegated spotlight for panels marked with `data-spotlight`.
 * Presentation only; all effects are disabled or reduced for touch and
 * `prefers-reduced-motion` visitors.
 */
export function SiteEffects() {
  const barRef = useRef<HTMLSpanElement>(null)
  const auraRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    const doc = document.documentElement
    let frame = 0

    const updateProgress = () => {
      frame = 0
      if (!bar) return
      const max = doc.scrollHeight - window.innerHeight
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      bar.style.setProperty('--scroll-progress', value.toFixed(4))
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(updateProgress)
    }
    updateProgress()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
    resizeObserver?.observe(document.body)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      resizeObserver?.disconnect()
    }
  }, [])

  useEffect(() => {
    const aura = auraRef.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    let raf = 0
    let nextX = 0
    let nextY = 0

    const paint = () => {
      raf = 0
      if (!aura) return
      aura.style.setProperty('--aura-x', `${nextX}px`)
      aura.style.setProperty('--aura-y', `${nextY}px`)
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-spotlight]') : null
      if (target) {
        const rect = target.getBoundingClientRect()
        target.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
        target.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
        target.classList.add('is-spotlit')
      }
      if (event.pointerType !== 'mouse' || reduce.matches || !finePointer.matches) return
      nextX = event.clientX
      nextY = event.clientY
      aura?.classList.add('is-on')
      if (!raf) raf = window.requestAnimationFrame(paint)
    }
    const onOut = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-spotlight]') : null
      if (!target) return
      const related = event.relatedTarget
      if (!(related instanceof Node) || !target.contains(related)) target.classList.remove('is-spotlit')
    }
    const onLeave = () => aura?.classList.remove('is-on')
    const onMotionChange = () => {
      if (reduce.matches) aura?.classList.remove('is-on')
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerout', onOut, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    reduce.addEventListener('change', onMotionChange)

    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerout', onOut)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      reduce.removeEventListener('change', onMotionChange)
    }
  }, [])

  return (
    <>
      <div className="site-grain" aria-hidden="true" />
      <div ref={auraRef} className="cursor-aura" aria-hidden="true" />
      <div className="scroll-progress" aria-hidden="true">
        <span ref={barRef} />
      </div>
    </>
  )
}
