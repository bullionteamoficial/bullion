import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react'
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

function LicenseCta({ locale }: { locale: Lang }) {
  const copy = academyCopy[locale]
  return (
    <aside aria-label={copy.license} className="flex flex-col items-start gap-4 rounded-2xl border border-gold/25 bg-linear-to-br from-gold/10 to-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
      <p className="font-display text-xl font-bold tracking-tight text-foreground">{copy.license}</p>
      <Link href="/dashboard" prefetch={false} className="btn-gold inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-full px-5 py-3 text-center text-sm font-bold motion-reduce:transition-none motion-reduce:hover:transform-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:w-auto">
        {copy.licenseCta}<ArrowRight aria-hidden="true" className="size-4 shrink-0" />
      </Link>
    </aside>
  )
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
          <div className="mx-auto max-w-6xl px-5 pt-5 pb-9 sm:px-8 sm:pt-7 sm:pb-12 lg:px-10">
            <nav aria-label={copy.breadcrumbs} className="mb-6 sm:mb-8">
              <ol className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                <li><Link href={academyPath(locale)} className="inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-gold-light hover:text-foreground focus-visible:outline-2 focus-visible:outline-gold"><ArrowLeft aria-hidden="true" className="size-4" />{copy.back}</Link></li>
                <li aria-current="page" className="inline-flex items-center gap-2"><ChevronRight aria-hidden="true" className="size-3.5" />{copy.article} {guide.id}</li>
              </ol>
            </nav>
            <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] md:gap-10">
              <div>
                <p className="eyebrow mb-3">BULLION Academy</p>
                <h1 className="font-display text-[clamp(2.35rem,5.1vw,4.2rem)] font-extrabold leading-[1.05] tracking-[-0.055em] text-balance">{article.title}</h1>
                <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-muted-foreground sm:text-lg">{article.description}</p>
              </div>
              <div className="hidden overflow-hidden rounded-2xl border border-gold/20 md:block"><GuideArtwork id={guide.id} /></div>
            </div>
          </div>
        </header>
        <div className="mx-auto flex max-w-3xl flex-col gap-8 px-5 pt-9 pb-10 sm:gap-10 sm:px-8 sm:py-12">
          {article.sections.map(([heading, text]) => (
            <section key={heading} className="flex flex-col gap-3">
              <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.03em] sm:text-[1.7rem]">{heading}</h2>
              <p className="text-[1.025rem] leading-[1.8] text-foreground/80">{text}</p>
            </section>
          ))}
          <section className="rounded-2xl border border-line bg-surface/70 p-5 sm:p-7">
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
          <LicenseCta locale={locale} />
        </div>
      </article>
      <section aria-labelledby="related-guides" className="border-t border-line bg-surface/40">
        <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-12">
          <h2 id="related-guides" className="mb-6 font-display text-3xl font-bold tracking-[-0.04em]">{copy.related}</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {relatedGuides(guide).map((entry) => <li key={entry.id}><GuideCard guide={entry} locale={locale} from={guide.id} /></li>)}
          </ul>
        </div>
      </section>
    </>
  )
}
