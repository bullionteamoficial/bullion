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

export function GuideArtwork({ id }: { id: GuideId }) {
  const Icon = icons[id]
  return (
    <div aria-hidden="true" className="relative isolate grid h-24 w-full place-items-center overflow-hidden bg-surface-2 sm:aspect-[2.6] sm:h-auto">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--color-gold-dark),transparent_72%)] opacity-20" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-gold)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-gold)_1px,transparent_1px)] bg-size-[24px_24px] bg-position-[center_center] opacity-[0.08] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />
      <span className="absolute top-3 left-4 font-mono text-[0.55rem] tracking-[0.22em] text-gold/70">/{id}</span>
      <div className="relative grid size-[4.3rem] place-items-center rounded-full border border-dashed border-gold/30 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105 sm:size-[5.4rem]">
        <div className="grid size-[3.25rem] place-items-center rounded-full border border-gold/25 bg-background/70 sm:size-[4.1rem]">
          <Icon className="size-6 text-gold-light sm:size-8" strokeWidth={1.25} />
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
    className: 'mt-auto inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-full border border-gold/25 bg-gold/8 px-3.5 py-2 text-sm font-semibold text-gold-light transition-colors hover:border-gold/65 hover:bg-gold/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-fit',
    children: <>{copy.read}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" /></>,
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-gold/45 focus-within:border-gold/60">
      <GuideArtwork id={guide.id} />
      <div className="flex flex-1 flex-col border-t border-line p-4 sm:p-6">
        <p className="mb-2 font-mono text-[0.64rem] tracking-[0.16em] text-gold uppercase">{copy.article} {guide.id}</p>
        <h3 className="font-display text-[1.15rem] leading-snug font-bold tracking-[-0.025em] text-pretty sm:text-xl">{article.title}</h3>
        <p className="mt-2 mb-4 text-sm leading-relaxed text-muted-foreground">{article.description}</p>
        {from ? <AcademyRelatedLink {...ctaProps} locale={locale} from={from} to={guide.id} /> : <Link {...ctaProps} />}
      </div>
    </article>
  )
}
