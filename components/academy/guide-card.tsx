import { ArrowUpRight, Bitcoin, Blocks, ChartNoAxesCombined, Coins, Network, PanelsTopLeft, Wallet } from 'lucide-react'
import Link from 'next/link'
import { AcademyRelatedLink } from './academy-interactions'
import type { AcademyGuide, GuideId } from '@/lib/academy-content'
import { academyCopy, academyPath } from '@/lib/academy'
import type { Lang } from '@/lib/content'

const icons = {
  '01': Blocks, '02': Bitcoin, '03': Network, '04': ChartNoAxesCombined,
  '05': PanelsTopLeft, '06': Coins, '07': Wallet,
}

export function GuideArtwork({ id, variant = 'card' }: { id: GuideId; variant?: 'card' | 'feature' }) {
  const Icon = icons[id]
  return (
    <div aria-hidden="true" className={`relative isolate grid w-full place-items-center overflow-hidden bg-surface-2 ${variant === 'feature' ? 'h-52 sm:h-60' : 'h-36 sm:aspect-[2.35] sm:h-auto'}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--color-gold-dark),transparent_70%)] opacity-30" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-gold)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-gold)_1px,transparent_1px)] bg-size-[24px_24px] bg-position-[center_center] opacity-[0.08] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0b0b0f] to-transparent" />
      <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent_35%,rgba(255,246,214,0.06)_48%,transparent_62%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <span className="absolute top-3 left-4 font-mono text-[0.58rem] tracking-[0.22em] text-gold/70">/{id}</span>
      <span className="absolute bottom-3 right-4 font-mono text-[0.52rem] uppercase tracking-[0.2em] text-gold/35">BULLION</span>
      <div className="absolute size-[8.5rem] rounded-full border border-gold/10 [animation:pub-orbit-spin_40s_linear_infinite]" />
      <div className={`relative grid place-items-center rounded-full border border-dashed border-gold/30 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105 motion-safe:group-hover:rotate-6 ${variant === 'feature' ? 'size-24 sm:size-28' : 'size-[4.6rem] sm:size-[5.2rem]'}`}>
        <div className={`grid place-items-center rounded-full border border-gold/25 bg-background/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_14px_34px_-18px_rgba(214,175,98,0.6)] ${variant === 'feature' ? 'size-[4.6rem] sm:size-[5.4rem]' : 'size-[3.5rem] sm:size-[4rem]'}`}>
          <Icon className={`text-gold-light ${variant === 'feature' ? 'size-9 sm:size-10' : 'size-6 sm:size-7'}`} strokeWidth={1.3} />
        </div>
      </div>
    </div>
  )
}

export function GuideCard({ guide, locale, from }: { guide: AcademyGuide; locale: Lang; from?: GuideId }) {
  const copy = academyCopy[locale]
  const article = guide[locale]
  const ctaProps = {
    href: academyPath(locale, guide),
    'aria-label': `${copy.read}: ${article.title}`,
    className: 'mt-auto inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-full border border-gold/25 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold-light transition-[border-color,background-color] duration-200 hover:border-gold/60 hover:bg-gold/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-fit',
    children: <>{copy.read}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" /></>,
  }

  return (
    <article data-spotlight className="card-premium group relative flex h-full flex-col overflow-hidden rounded-3xl focus-within:border-gold/60">
      <GuideArtwork id={guide.id} />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="mb-2 flex items-center gap-2 font-mono text-[0.62rem] tracking-[0.16em] text-gold uppercase">
          <span aria-hidden="true" className="h-px w-4 bg-gold/60" />
          {copy.article} {guide.id}
        </p>
        <h3 className="font-display text-[1.15rem] leading-snug font-bold tracking-[-0.02em] text-pretty text-foreground transition-colors duration-200 group-hover:text-gold-light sm:text-xl">{article.title}</h3>
        <p className="mt-2.5 mb-5 flex-1 text-sm leading-relaxed text-muted-foreground">{article.description}</p>
        {from ? <AcademyRelatedLink {...ctaProps} locale={locale} from={from} to={guide.id} /> : <Link {...ctaProps} />}
      </div>
    </article>
  )
}
