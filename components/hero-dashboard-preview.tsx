'use client'

import Link from 'next/link'
import { Activity, ArrowUpRight, CheckCircle2, Layers3, Play, Zap } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { trackCta } from '@/lib/analytics'

const points = [15,20,19,28,36,32,44,46,52,48,61,66]
const coords = points.map((y,i)=>`${Math.round(i*360/(points.length-1))},${110-y}`).join(' ')

export function HeroDashboardPreview() {
  const { lang } = useLanguage()
  const es = lang === 'es'
  return (
    <Link href="/how-it-works#dashboard-demo" onClick={()=>trackCta('cta_how_it_works','hero-dashboard-preview')}
      aria-label={es ? 'Abrir la demo interactiva del dashboard BULLION' : 'Open the interactive BULLION dashboard demo'}
      className="group relative mx-auto block w-full max-w-[580px] rounded-[1.6rem] border border-gold/35 bg-[linear-gradient(145deg,#181510,#09090c_45%,#09090b)] p-3 shadow-[0_24px_85px_-35px_rgba(214,175,98,0.35)] transition duration-300 hover:-translate-y-1 hover:border-gold/60 sm:p-5">
      <div aria-hidden="true" className="pointer-events-none absolute -inset-6 -z-10 rounded-full bg-gold/10 blur-3xl"/>
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg border border-gold/30 bg-gold/10 font-display text-base font-bold text-gold">B</span>
          <span className="font-display text-sm font-bold tracking-[0.16em] text-foreground">BULLION</span>
        </div>
        <span className="rounded-full border border-gold/30 bg-gold/[0.08] px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-gold">{es ? 'Demo interactiva' : 'Interactive demo'}</span>
      </div>
      <div className="mt-5 flex items-center justify-between gap-4">
        <div><p className="text-xs text-muted-foreground">{es ? 'Vista previa' : 'Preview'}</p><h2 className="font-display mt-1 text-xl font-bold text-foreground">Dashboard BULLION</h2></div>
        <span className="flex size-9 items-center justify-center rounded-full border border-gold/30 text-gold transition group-hover:bg-gold/10"><ArrowUpRight className="size-4" aria-hidden="true"/></span>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-white/10 bg-white/[0.035] p-3"><Layers3 className="size-4 text-gold" aria-hidden="true"/><p className="mt-3 text-[10px] text-muted-foreground">Networks</p><p className="mt-1 font-display text-xl font-bold text-foreground">2</p></div>
        <div className="rounded-xl border border-white/10 bg-white/[0.035] p-3"><Zap className="size-4 text-gold" aria-hidden="true"/><p className="mt-3 text-[10px] text-muted-foreground">Power</p><p className="mt-1 font-display text-xl font-bold text-foreground">x2</p></div>
        <div className="rounded-xl border border-white/10 bg-white/[0.035] p-3"><CheckCircle2 className="size-4 text-gold" aria-hidden="true"/><p className="mt-3 text-[10px] text-muted-foreground">{es ? 'Estado' : 'Status'}</p><p className="mt-1 text-sm font-semibold text-gold">{es ? 'Simulado' : 'Simulated'}</p></div>
      </div>
      <div className="mt-3 rounded-xl border border-white/10 bg-black/25 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground"><Activity className="size-4 text-gold" aria-hidden="true"/>{es ? 'Actividad simulada de la red' : 'Simulated network activity'}</div>
        <svg viewBox="0 0 360 120" className="mt-3 h-28 w-full" role="img" aria-label={es ? 'Gráfico ilustrativo de actividad del dashboard' : 'Illustrative dashboard activity chart'}>
          <defs><linearGradient id="hero-activity-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d6af62" stopOpacity=".25"/><stop offset="100%" stopColor="#d6af62" stopOpacity="0"/></linearGradient></defs>
          {[20,50,80,110].map(y=><line key={y} x1="0" y1={y} x2="360" y2={y} stroke="#fff" strokeOpacity=".09"/>)}
          <polygon points={`0,120 ${coords} 360,120`} fill="url(#hero-activity-fill)"/>
          <polyline points={coords} fill="none" stroke="#d6af62" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="360" cy={110-points[points.length-1]} r="4" fill="#f0d28c"/>
        </svg>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl border border-gold/20 bg-gold/[0.07] p-3">
        <div><p className="text-xs font-semibold text-foreground">{es ? 'Explorá el dashboard realista' : 'Explore the interactive dashboard'}</p><p className="mt-0.5 text-[11px] text-muted-foreground">{es ? 'Network · Powers · HITS · Controles' : 'Network · Powers · HITS · Controls'}</p></div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold text-black"><Play className="size-4 fill-current" aria-hidden="true"/></span>
      </div>
    </Link>
  )
}
