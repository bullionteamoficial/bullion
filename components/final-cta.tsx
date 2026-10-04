'use client'

import Image from 'next/image'
import { useLanguage } from '@/components/language-provider'
import { Reveal } from '@/components/reveal'
import { TELEGRAM_URL } from '@/lib/content'

export function FinalCta() {
  const { t } = useLanguage()
  return (
    <section className="relative isolate overflow-hidden border-t border-white/[0.07] px-5 py-28 sm:px-8 lg:py-40">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-40"
        style={{
          maskImage: 'radial-gradient(closest-side at 50% 50%, #000 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(closest-side at 50% 50%, #000 40%, transparent 100%)',
        }}
      >
        <Image
          src="/images/bullion-mask.png"
          alt=""
          fill
          sizes="100vw"
          className="scale-150 object-cover object-center mix-blend-screen"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{ background: 'radial-gradient(50% 50% at 50% 50%, rgb(8 8 10 / 0.5) 0%, rgb(8 8 10 / 0.9) 100%)' }}
      />
      <Reveal className="mx-auto max-w-3xl text-center">
        <h2 className="font-display text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          <span className="text-gold-gradient">{t.final.title}</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t.final.text}
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <a href="#networks" className="btn-gold rounded-full px-8 py-3.5 text-sm font-semibold">
            {t.final.cta1}
          </a>
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost rounded-full px-8 py-3.5 text-sm font-medium text-foreground"
          >
            {t.final.cta2}
          </a>
        </div>
      </Reveal>
    </section>
  )
}
