'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { TELEGRAM_URL } from '@/lib/content'

export function Faq() {
  const { t } = useLanguage()
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="border-t border-white/[0.07] px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow={t.faq.eyebrow} title={t.faq.title} />
        <Reveal className="mt-14 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {t.faq.items.map((item, i) => {
            const open = openIndex === i
            return (
              <div key={item.q}>
                <h3>
                  <button
                    type="button"
                    id={`faq-trigger-${i}`}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${i}`}
                    onClick={() => setOpenIndex(open ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-5 text-left"
                  >
                    <span
                      className={`font-display text-base font-medium transition-colors sm:text-lg ${
                        open ? 'text-gold-light' : 'text-foreground group-hover:text-gold-light'
                      }`}
                    >
                      {item.q}
                    </span>
                    <Plus
                      className={`size-5 shrink-0 text-gold transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${i}`}
                  className={`grid transition-[grid-template-rows] duration-300 ${
                    open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-6 pr-10 text-sm leading-relaxed text-muted-foreground sm:text-base">{item.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </Reveal>
        <Reveal className="mt-10 flex justify-center">
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold inline-flex w-full items-center justify-center rounded-full px-8 py-3.5 text-sm font-semibold sm:w-auto"
          >
            {t.faq.contact}
          </a>
        </Reveal>
      </div>
    </section>
  )
}
