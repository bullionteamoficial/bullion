import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, ChevronRight } from 'lucide-react'
import { Reveal } from '@/components/reveal'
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
        <header className="hero-glow relative isolate overflow-hidden border-b border-white/[0.07]">
          <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 -z-10 opacity-70" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 -z-10 size-[26rem] rounded-full border border-gold/10 sm:size-[34rem]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-8 -z-10 size-[18rem] rounded-full border border-dashed border-gold/15 sm:size-[26rem] [animation:pub-orbit-spin_80s_linear_infinite]"
          />
          <span
            aria-hidden="true"
            className="watermark-word pointer-events-none absolute -bottom-6 right-0 -z-10 hidden text-[11rem] opacity-60 lg:block"
          >
            /{guide.id}
          </span>
          <div className="relative mx-auto max-w-6xl px-4 pb-9 pt-4 sm:px-8 sm:pb-14 sm:pt-8 lg:px-10">
            <nav aria-label={copy.breadcrumbs} className="mb-5 sm:mb-10">
              <ol className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground sm:text-sm">
                <li><Link href={academyPath(locale)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full font-semibold text-gold-light transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"><ArrowLeft aria-hidden="true" className="size-4 shrink-0" />{copy.back}</Link></li>
                <li aria-current="page" className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.12em]"><ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />{copy.article} {guide.id}</li>
              </ol>
            </nav>
            <div className="grid items-center gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] md:gap-10">
              <div>
                <p className="eyebrow mb-3 inline-flex items-center gap-3 rounded-full border border-gold/25 bg-gold/[0.055] px-3 py-1.5">
                  <span aria-hidden="true" className="size-1 rotate-45 bg-gold" />BULLION Academy
                </p>
                <h1 className="max-w-3xl text-balance font-display text-[clamp(1.95rem,7.6vw,2.7rem)] leading-[1.06] font-extrabold tracking-[-0.035em] [overflow-wrap:anywhere] md:text-[clamp(2.6rem,5.1vw,4.1rem)]">{article.title}</h1>
                <p className="mt-4 max-w-[62ch] text-pretty text-base leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg">{article.description}</p>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="meta-chip">
                    <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
                    {copy.article} {guide.id}
                  </span>
                  <span className="meta-chip">
                    {article.sections.length} {locale === 'es' ? 'secciones' : 'sections'}
                  </span>
                </div>
              </div>
              <div className="hero-stage hidden overflow-hidden rounded-3xl border border-gold/20 shadow-[0_28px_70px_-42px_rgba(214,175,98,0.5)] md:block">
                <GuideArtwork id={guide.id} variant="feature" />
              </div>
            </div>
          </div>
        </header>
        <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-9 sm:gap-10 sm:px-8 sm:py-14">
          {article.sections.map(([heading, text], index) => (
            <Reveal key={heading}>
              <section className="relative flex flex-col gap-2.5 sm:gap-3">
                <span aria-hidden="true" className="num-ghost -left-16 top-0 hidden text-[5rem] lg:block">0{index + 1}</span>
                <div className="flex items-baseline gap-3">
                  <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg border border-gold/25 bg-gold/[0.07] font-mono text-[0.6rem] tracking-[0.12em] text-gold">0{index + 1}</span>
                  <h2 className="font-display text-[1.35rem] leading-tight font-bold tracking-[-0.025em] text-foreground sm:text-[1.7rem]">{heading}</h2>
                </div>
                <p className="border-l border-gold/20 pl-4 text-[1rem] leading-[1.75] text-foreground/85 sm:pl-5 sm:text-[1.045rem] sm:leading-[1.82]">{text}</p>
              </section>
            </Reveal>
          ))}
          <Reveal>
            <section data-spotlight className="surface-panel relative overflow-hidden rounded-3xl p-5 sm:p-7">
              <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
              <h2 className="font-display text-xl font-bold tracking-tight text-foreground">{copy.sources}</h2>
              <ul className="mt-3 divide-y divide-white/[0.07]">
                {guide.sources.map((url) => (
                  <li key={url}>
                    <a href={url} className="group flex min-h-11 items-center justify-between gap-3 rounded-lg py-2.5 text-sm text-gold-light transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-gold">
                      <span>{sourceLabels[url] ?? new URL(url).hostname}</span><ArrowUpRight aria-hidden="true" className="size-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
          <Reveal>
            <AcademyLicenseCta locale={locale} guideId={guide.id} />
          </Reveal>
        </div>
      </article>
      <section aria-labelledby="related-guides" className="relative overflow-hidden border-t border-white/[0.07] bg-surface/40">
        <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 top-0 h-64 opacity-20" />
        <div className="relative mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
          <div className="mb-5 flex items-center justify-between gap-3 sm:mb-7">
            <h2 id="related-guides" className="font-display text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">{copy.related}</h2>
            <span aria-hidden="true" className="hairline-x hidden w-24 sm:block" />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {relatedGuides(guide).map((entry, index) => (
              <li key={entry.id} className="h-full">
                <Reveal delay={index * 70} className="h-full"><GuideCard guide={entry} locale={locale} from={guide.id} /></Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
