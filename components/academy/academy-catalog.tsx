import Image from 'next/image'
import { ArrowDown } from 'lucide-react'
import { GoldDust } from '@/components/gold-dust'
import { Reveal } from '@/components/reveal'
import { AcademyLicenseCta } from './academy-license-cta'
import { GuideCard } from './guide-card'
import { academyCopy, academyHeroImage } from '@/lib/academy'
import { guides } from '@/lib/academy-content'
import type { Lang } from '@/lib/content'

export function AcademyCatalog({ locale }: { locale: Lang }) {
  const copy = academyCopy[locale]
  const title = copy.title.split(' ')
  const finalWords = title.splice(-2).join(' ')
  return (
    <>
      <section className="hero-glow relative isolate overflow-hidden border-b border-white/[0.07]">
        <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 -z-10 opacity-70" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-24 -z-10 size-[28rem] rounded-full border border-gold/10 sm:size-[38rem]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-2 -z-10 size-[22rem] rounded-full border border-dashed border-gold/15 sm:size-[30rem] [animation:pub-orbit-spin_80s_linear_infinite]"
        />
        <div className="mx-auto grid max-w-6xl items-center px-4 sm:px-8 md:grid-cols-[1.04fr_0.96fr] md:gap-6 lg:px-10">
          <div className="relative z-10 flex flex-col items-start pb-6 pt-10 sm:pt-14 md:py-20 lg:py-24">
            <p className="eyebrow inline-flex items-center gap-3 rounded-full border border-gold/25 bg-gold/[0.055] px-3.5 py-1.5">
              <span className="pulse-dot" aria-hidden="true" />
              {copy.eyebrow}
            </p>
            <h1 className="mt-5 max-w-xl text-balance font-display text-[clamp(2.15rem,9.4vw,3rem)] leading-[1.02] font-extrabold tracking-[-0.04em] text-foreground md:mt-6 md:text-[clamp(2.75rem,4.7vw,4rem)]">
              <span className="block">{title.join(' ')}</span>
              <span className="text-gold-gradient relative inline-block pb-1">
                {finalWords}
                <svg aria-hidden="true" viewBox="0 0 240 10" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-2.5 w-full text-gold/60">
                  <path d="M2 7C48 3 120 2 170 4c28 1 50 2 68 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg md:mt-6">{copy.lead}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-8">
              <a href="#guides" className="btn-gold inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-xs font-semibold uppercase tracking-[0.12em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
                {copy.catalog}<ArrowDown aria-hidden="true" className="size-3.5" />
              </a>
              <span className="meta-chip">
                {String(guides.length).padStart(2, '0')} {locale === 'es' ? 'guías' : 'guides'}
              </span>
            </div>
            <div className="mt-8 flex items-center gap-4 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground/75">
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="h-px w-6 bg-gold/50" />
                BULLION · ACADEMY
              </span>
              <span aria-hidden="true" className="hidden h-3 w-px bg-white/12 sm:block" />
              <span className="hidden sm:inline">BTC · ETH · SOL · LTC · DOGE · XMR</span>
            </div>
          </div>
          <div className="relative mx-auto -mt-1 w-full max-w-[540px] md:mt-0">
            <div aria-hidden="true" className="pointer-events-none absolute inset-[4%] opacity-70">
              <GoldDust />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-[10%] rounded-full bg-[radial-gradient(circle,rgba(214,175,98,0.2),rgba(214,175,98,0.05)_48%,transparent_70%)] blur-2xl" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-[4%] rounded-full border border-gold/10" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-[12%] rounded-full border border-dashed border-gold/15 [animation:pub-orbit-spin_54s_linear_infinite]" />
            <div className="relative aspect-[1.9] max-h-60 w-full sm:aspect-[1.6] sm:max-h-80 md:aspect-square md:max-h-none">
              <Image src={academyHeroImage} alt="" fill preload sizes="(max-width: 767px) 90vw, 500px" className="object-contain mix-blend-screen [mask-image:radial-gradient(ellipse_at_center,black_60%,transparent_100%)]" />
            </div>
            <div className="hero-hud hero-hud-a absolute right-2 top-[10%] hidden items-center gap-2 rounded-2xl px-3 py-2 md:flex">
              <span className="grid size-7 place-items-center rounded-lg border border-gold/30 bg-gold/10 font-mono text-[0.58rem] text-gold">01</span>
              <span className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-foreground/80">
                {locale === 'es' ? 'Guías paso a paso' : 'Step-by-step guides'}
              </span>
            </div>
            <div className="hero-hud hero-hud-b absolute bottom-[12%] left-0 hidden items-center gap-2 rounded-2xl px-3 py-2 md:flex">
              <span className="size-1.5 rounded-full bg-gold shadow-[0_0_10px_2px_rgba(214,175,98,0.55)]" />
              <span className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-foreground/80">
                {locale === 'es' ? 'Contenido en español e inglés' : 'Spanish & English content'}
              </span>
            </div>
          </div>
        </div>
      </section>
      <section id="guides" aria-labelledby="guides-title" className="relative mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-18">
        <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 top-0 h-64 opacity-20" />
        <div className="relative mb-6 flex items-end justify-between gap-3 sm:mb-8">
          <div>
            <p className="eyebrow mb-2 hidden items-center gap-2 sm:inline-flex">
              <span aria-hidden="true" className="size-1 rotate-45 bg-gold" />
              BULLION Academy
            </p>
            <h2 id="guides-title" className="font-display text-[1.6rem] leading-tight font-extrabold tracking-[-0.03em] sm:text-4xl">{copy.catalog}</h2>
          </div>
          <p aria-hidden="true" className="shrink-0 pb-1 font-mono text-[0.65rem] tracking-[0.13em] text-gold/75">01 — {String(guides.length).padStart(2, '0')}</p>
        </div>
        <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {guides.map((guide, index) => (
            <Reveal key={guide.id} delay={(index % 3) * 55} className="h-full">
              <GuideCard guide={guide} locale={locale} />
            </Reveal>
          ))}
          <div className="h-full lg:col-span-2"><AcademyLicenseCta locale={locale} /></div>
        </div>
      </section>
    </>
  )
}
