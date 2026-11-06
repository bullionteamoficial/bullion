'use client'

import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { InteractiveMiningPreview } from '@/components/interactive-mining-preview'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { Container, SectionHeading } from '@/components/section-heading'

export function DashboardPreview() {
  const { t, lang } = useLanguage()
  const p = t.preview
  const es = lang === 'es'

  return (
    <section id="dashboard-demo" className="section-rule min-w-0 overflow-hidden bg-surface/40 py-12 sm:py-24" aria-labelledby="preview-title">
      <Container className="grid min-w-0 gap-8 lg:grid-cols-[0.77fr_1.23fr] lg:items-center lg:gap-12">
        <div>
          <div id="preview-title">
            <SectionHeading eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          </div>
          <ul className="mt-6 space-y-3">
            {p.points.map(point => <li key={point} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
              <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />{point}
            </li>)}
          </ul>
          <div className="mt-6 rounded-xl border border-gold/20 bg-gold/[0.04] p-4">
            <p className="text-sm font-semibold text-foreground">{es ? 'Probá BULLION antes de crear tu cuenta' : 'Try BULLION before you sign up'}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {es
                ? 'Cambiá de red, elegí una potencia y controlá la actividad de ejemplo. La vista es interactiva, sin acceder a una cuenta.'
                : 'Switch networks, choose a power level and control sample activity. Explore without an account.'}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <CtaLink href="/register" event="cta_create_account" location="interactive-dashboard-preview">
              {p.cta}<ArrowRight className="size-4" aria-hidden="true" />
            </CtaLink>
            <Link href="/plans#configurator" className="btn-ghost inline-flex items-center rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-foreground hover:border-gold/40">
              {es ? 'Ver planes' : 'Explore plans'}
            </Link>
          </div>
        </div>
        <Reveal>
          <figure className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[linear-gradient(180deg,#101013,#0a0a0c)] shadow-[0_30px_80px_-30px_rgba(212,171,90,0.2)]">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3">
                <span className="font-mono text-[11px] text-muted-foreground">{p.windowTitle}</span>
                <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-1 font-mono text-[10px] tracking-wide text-gold">
                  {es ? 'MODO DE PRUEBA' : 'PREVIEW MODE'}
                </span>
              </div>
              <div className="p-3 sm:p-4">
                <InteractiveMiningPreview es={es} />
              </div>
            </div>
            <figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {es ? 'Vista interactiva ilustrativa: datos y actividad simulados, sin operaciones ni resultados reales. El dashboard completo se habilita según tu licencia.' :
                'Interactive illustration: simulated data and activity, without real operations or results. Full dashboard access depends on your license.'}
            </figcaption>
          </figure>
        </Reveal>
      </Container>
    </section>
  )
}
