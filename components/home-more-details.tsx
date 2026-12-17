'use client'

import { useState } from 'react'
import { ChevronDown, Sparkles } from 'lucide-react'
import { Benefits } from '@/components/benefits'
import { StartSteps } from '@/components/start-steps'
import { Trust, FaqPreview } from '@/components/trust-faq'
import { useLanguage } from '@/components/language-provider'

// The same sections remain available on mobile without forcing every visitor
// to scroll through them before reaching the final call to action.
export function HomeMoreDetails() {
  const [expanded, setExpanded] = useState(false)
  const { lang } = useLanguage()

  return (
    <>
      <div className="section-rule px-5 py-8 text-center lg:hidden">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="home-more-details"
          onClick={() => setExpanded((value) => !value)}
          className="btn-ghost mx-auto flex min-h-12 items-center justify-center gap-3 rounded-full border-gold/25 px-6 py-3 text-sm font-semibold text-foreground"
        >
          <Sparkles className="size-4 text-gold" aria-hidden="true" />
          {lang === 'es' ? (expanded ? 'Mostrar menos información' : 'Ver beneficios, pasos y preguntas') : (expanded ? 'Show less information' : 'Explore benefits, steps and FAQ')}
          <ChevronDown className={`size-4 text-gold transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      <div id="home-more-details" className={expanded ? 'block' : 'hidden lg:block'}>
        <Benefits />
        <StartSteps />
        <Trust />
        <FaqPreview />
      </div>
    </>
  )
}
