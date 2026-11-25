import Image from 'next/image'
import { ArrowDown } from 'lucide-react'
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
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center px-4 sm:px-8 md:grid-cols-[1.04fr_1fr] md:gap-4 lg:px-10">
          <div className="relative z-10 flex flex-col items-start pt-8 sm:pt-12 md:py-14 lg:py-16">
            <p className="eyebrow inline-flex items-center gap-2.5"><span aria-hidden="true" className="h-px w-5 bg-gold/70" />{copy.eyebrow}</p>
            <h1 className="mt-3 max-w-xl font-display text-[clamp(2rem,9.5vw,3rem)] leading-[1.04] font-extrabold tracking-[-0.06em] text-balance md:mt-5 md:text-[clamp(2.6rem,5.5vw,4.6rem)]">{title.join(' ')}{' '}<span className="text-gold-gradient block">{finalWords}</span></h1>
            <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground sm:text-lg md:mt-6">{copy.lead}</p>
            <a href="#guides" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/35 px-4 text-xs font-semibold text-gold-light transition-colors hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold md:mt-7">
              {copy.catalog}<ArrowDown aria-hidden="true" className="size-3.5" />
            </a>
          </div>
          <div className="relative -mx-2 aspect-[2.35] max-h-52 overflow-hidden sm:aspect-[1.55] sm:max-h-72 md:mx-0 md:aspect-[1.18] md:max-h-none">
            <Image src={academyHeroImage} alt="" fill preload sizes="(max-width: 767px) 100vw, 530px" className="object-cover [mask-image:radial-gradient(ellipse_at_center,black_38%,transparent_73%)] sm:object-contain" />
          </div>
        </div>
      </section>
      <section id="guides" aria-labelledby="guides-title" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-8 sm:px-8 sm:py-11 lg:px-10 lg:py-14">
        <div className="mb-4 flex items-baseline justify-between gap-3 sm:mb-7">
          <h2 id="guides-title" className="font-display text-[1.375rem] leading-tight font-bold tracking-[-0.045em] sm:text-4xl">{copy.catalog}</h2>
          <p aria-hidden="true" className="shrink-0 font-mono text-[0.65rem] tracking-[0.13em] text-gold/85">01 — {String(guides.length).padStart(2, '0')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {guides.map((guide) => <GuideCard key={guide.id} guide={guide} locale={locale} />)}
          <div className="lg:col-span-2"><AcademyLicenseCta locale={locale} /></div>
        </div>
      </section>
    </>
  )
}
