'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'

// The live marketing demo is below the fold. Do not download, hydrate or
// animate it until the user is close to the section (or jumps to its anchor).
const DashboardPreview = dynamic(
  () => import('@/components/dashboard-preview').then((mod) => mod.DashboardPreview),
  { ssr: false, loading: () => <DemoPlaceholder /> },
)

function DemoPlaceholder() {
  return (
    <section aria-label="Dashboard preview" aria-busy="true"
      className="section-rule min-w-0 bg-surface/40 px-5 py-12 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto h-7 w-56 max-w-full rounded bg-white/[0.06]" aria-hidden="true" />
        <div className="mx-auto mt-4 h-4 w-72 max-w-full rounded bg-white/[0.04]" aria-hidden="true" />
        <div className="mt-8 h-[320px] rounded-2xl border border-gold/15 bg-white/[0.025] sm:h-[470px]" aria-hidden="true" />
      </div>
    </section>
  )
}

export function DeferredDashboardPreview() {
  const anchorRef = useRef<HTMLDivElement>(null)
  const [nearby, setNearby] = useState(false)

  useEffect(() => {
    const node = anchorRef.current
    if (!node) return
    const jumpToDemo = () => {
      if (window.location.hash === '#dashboard-demo') setNearby(true)
    }
    jumpToDemo()
    window.addEventListener('hashchange', jumpToDemo)
    if (!('IntersectionObserver' in window)) {
      setNearby(true)
      return () => window.removeEventListener('hashchange', jumpToDemo)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearby(true)
        observer.disconnect()
      }
    }, { rootMargin: '700px 0px' })
    observer.observe(node)
    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', jumpToDemo)
    }
  }, [])

  return (
    <div ref={anchorRef} id={nearby ? undefined : "dashboard-demo"}>
      {nearby ? <DashboardPreview /> : <DemoPlaceholder />}
    </div>
  )
}
