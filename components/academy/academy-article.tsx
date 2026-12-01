import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, ChevronRight } from 'lucide-react'
import { AcademyLicenseCta } from './academy-license-cta'
import { GuideArtwork, GuideCard } from './guide-card'
import type { AcademyGuide } from '@/lib/academy-content'
import { academyCopy, academyPath, academyStructuredData, relatedGuides } from '@/lib/academy'
import type { Lang } from '@/lib/content'

const sourceLabels: Record<string, string> = {
  'https://bitcoin.org/en/how-it-works': 'Bitcoin.org — How Bitcoin works',
  'https://developer.bitcoin.org/devguide/mining.html': 'Bitcoin Developer Guide — Mining',
  'https://ethereum.org/roadmap/merge/': 'Ethereum — The Merge',
  'https://solana.com/news/proof-of-history': 'Solana — Proof of History',
  'https://dogecoin.com/dogepedia/articles/what-is-a-miner/': 'Dogepedia — What is a miner?',
  'https://web.getmonero.org/resources/moneropedia/randomx.html': 'Moneropedia — RandomX',
  'https://tether.to/en/supported-protocols/': 'Tether — Supported Protocols',
  'https://docs.bnbchain.org/bnb-smart-chain/introduction/': 'BNB Smart Chain — Introduction',
  'https://bitcoin.org/en/faq': 'Bitcoin.org — FAQ',
}

export function AcademyArticle({ locale, guide, nonce }: { locale: Lang; guide: AcademyGuide; nonce?: string }) {
  const copy = academyCopy[locale]
  const article = guide[locale]
  const schema = JSON.stringify(academyStructuredData(locale, guide)).replace(/</g, '\\u003c')
  return (
    <>
      <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: schema }} />
      <article>
        <header className="border-b border-line bg-linear-to-br from-surface/85 to-background">
          <div className="mx-auto max-w-6xl px-4 pt-2 pb-7 sm:px-8 sm:pt-7 sm:pb-12 lg:px-10">
            <nav aria-label={copy.breadcrumbs} className="mb-4 sm:mb-8">
              <ol className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground sm:text-sm">
                <li><Link href={academyPath(locale)} className="inline-flex min-h-11 items-center gap-1.5 rounded-sm font-semibold text-gold-light hover:text-foreground focus-visible:outline-2 focus-visible:outline-gold"><ArrowLeft aria-hidden="true" className="size-4 shrink-0" />{copy.back}</Link></li>
                <li aria-current="page" className="inline-flex items-center gap-1.5"><ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />{copy.article} {guide.id}</li>
              </ol>
            </nav>
            <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] md:gap-10">
              <div>
                <p className="eyebrow mb-2.5 sm:mb-3">BULLION Academy</p>
                <h1 className="font-display text-[clamp(1.85rem,7.6vw,2.6rem)] leading-[1.08] font-extrabold tracking-[-0.045em] text-pretty [overflow-wrap:anywhere] md:text-[clamp(2.6rem,5.1vw,4.2rem)]">{article.title}</h1>
                <p className="mt-3.5 max-w-[62ch] text-[0.9375rem] leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg">{article.description}</p>
              </div>
              <div className="hidden overflow-hidden rounded-2xl border border-gold/20 md:block"><GuideArtwork id={guide.id} /></div>
            </div>
          </div>
        </header>
        <div className="mx-auto flex max-w-3xl flex-col gap-7 px-4 py-7 sm:gap-10 sm:px-8 sm:py-12">
          {article.sections.map(([heading, text]) => (
            <section key={heading} className="flex flex-col gap-2.5 sm:gap-3">
              <h2 className="font-display text-[1.3rem] leading-tight font-bold tracking-[-0.03em] sm:text-[1.7rem]">{heading}</h2>
              <p className="text-base leading-[1.7] text-foreground/85 sm:text-[1.025rem] sm:leading-[1.8]">{text}</p>
            </section>
          ))}
          <section className="rounded-2xl border border-line bg-surface/70 p-4 sm:p-7">
            <h2 className="font-display text-xl font-bold tracking-tight">{copy.sources}</h2>
            <ul className="mt-3 divide-y divide-line">
              {guide.sources.map((url) => (
                <li key={url}>
                  <a href={url} className="flex min-h-11 items-center justify-between gap-3 rounded-sm py-2 text-sm text-gold-light hover:text-foreground focus-visible:outline-2 focus-visible:outline-gold">
                    <span>{sourceLabels[url] ?? new URL(url).hostname}</span><ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <AcademyLicenseCta locale={locale} guideId={guide.id} />
        </div>
      </article>
      <section aria-labelledby="related-guides" className="border-t border-line bg-surface/40">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
          <h2 id="related-guides" className="mb-4 font-display text-2xl font-bold tracking-[-0.04em] sm:mb-6 sm:text-3xl">{copy.related}</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {relatedGuides(guide).map((entry) => <li key={entry.id}><GuideCard guide={entry} locale={locale} from={guide.id} /></li>)}
          </ul>
        </div>
      </section>
    </>
  )
}
