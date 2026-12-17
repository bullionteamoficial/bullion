'use client'

import { useEffect, useMemo, useState } from 'react'
import { OfficialText } from '@/components/official-badge'
import { CtaLink } from '@/components/cta-link'
import { FaqList } from '@/components/faq-list'
import { useLanguage } from '@/components/language-provider'
import { Container, PageHeader } from '@/components/section-heading'
import { Reveal } from '@/components/reveal'
import { TELEGRAM_URL } from '@/lib/content'
import { MessageCircleQuestionMark, Search, X } from 'lucide-react'

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export function HelpPage() {
  const { t, lang } = useLanguage()
  const p = t.pages.help
  const es = lang === 'es'
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const filtered = useMemo(() => {
    const term = normalize(query.trim())
    return p.categories
      .map((cat, originalIndex) => ({
        cat,
        originalIndex,
        items: term
          ? cat.items.filter((item) => normalize(item.q).includes(term) || normalize(item.a).includes(term))
          : cat.items,
      }))
      .filter((entry) => entry.items.length > 0)
  }, [p.categories, query])

  const totalMatches = filtered.reduce((sum, entry) => sum + entry.items.length, 0)

  useEffect(() => {
    const onScroll = () => {
      let current = filtered[0]?.originalIndex ?? 0
      for (const entry of filtered) {
        const el = document.getElementById(`cat-${entry.originalIndex}`)
        if (el && el.getBoundingClientRect().top <= 170) current = entry.originalIndex
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [filtered])

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} chapter="04" />

      <section className="relative overflow-hidden py-14 sm:py-24">
        <div aria-hidden="true" className="bg-dots-fade pointer-events-none absolute inset-x-0 top-0 h-64 opacity-25" />
        <Container className="relative grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
          <div className="min-w-0">
            <div className="lg:sticky lg:top-24">
              <label htmlFor="help-search" className="sr-only">
                {es ? 'Buscar en preguntas frecuentes' : 'Search frequently asked questions'}
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gold/75" aria-hidden="true" />
                <input
                  id="help-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={es ? 'Buscar una pregunta…' : 'Search a question…'}
                  className="min-h-12 w-full min-w-0 rounded-2xl border border-white/[0.12] bg-white/[0.03] py-3 pl-11 pr-12 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors hover:border-white/20 focus:border-gold/60 focus-visible:outline-offset-2"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={es ? 'Limpiar búsqueda' : 'Clear search'}
                    className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
              <p className="mt-2.5 min-h-5 px-1 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground/80" aria-live="polite">
                {query.trim()
                  ? es
                    ? `${totalMatches} ${totalMatches === 1 ? 'resultado' : 'resultados'}`
                    : `${totalMatches} ${totalMatches === 1 ? 'result' : 'results'}`
                  : `${p.categories.length} ${es ? 'categorías' : 'categories'}`}
              </p>

              <nav aria-label={p.title} className="mt-6 hidden lg:block">
                <p className="eyebrow mb-3 pl-4">FAQ</p>
                <ul className="space-y-1 border-l border-white/[0.08]">
                  {p.categories.map((cat, i) => {
                    const visible = filtered.some((entry) => entry.originalIndex === i)
                    const isActive = active === i && visible
                    return (
                      <li key={cat.title}>
                        <a
                          href={`#cat-${i}`}
                          onClick={() => setActive(i)}
                          aria-current={isActive ? 'true' : undefined}
                          className={`-ml-px flex min-h-11 items-center gap-2.5 border-l pl-4 text-sm transition-colors ${
                            isActive
                              ? 'border-gold bg-gradient-to-r from-gold/[0.09] to-transparent font-medium text-foreground'
                              : 'border-transparent text-muted-foreground hover:border-gold/40 hover:text-foreground'
                          } ${visible ? '' : 'opacity-40'}`}
                        >
                          <span className={`font-mono text-[0.6rem] tracking-wider ${isActive ? 'text-gold' : 'text-gold/50'}`}>0{i + 1}</span>
                          {cat.title}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </nav>

              <div className="mt-4 hidden rounded-2xl border border-gold/15 bg-gold/[0.035] p-4 lg:block">
                <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-gold/70">BullionTeam</p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {es ? 'Soporte para planes, pagos y cuenta.' : 'Support for plans, payments and your account.'}
                </p>
                <CtaLink href={TELEGRAM_URL} external event="cta_telegram" location="help-sidebar" variant="text" className="mt-2 min-h-11 text-xs">
                  <OfficialText focusable={false}>{t.cta.talk}</OfficialText>
                </CtaLink>
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-12">
            {filtered.length > 0 ? (
              filtered.map(({ cat, originalIndex, items }) => (
                <section
                  key={cat.title}
                  id={`cat-${originalIndex}`}
                  className="help-category scroll-mt-24"
                  aria-labelledby={`cat-title-${originalIndex}`}
                >
                  <div className="mb-5 flex items-baseline gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-gold/25 bg-gold/[0.07] font-mono text-[0.62rem] tracking-[0.08em] text-gold">
                      {String(originalIndex + 1).padStart(2, '0')}
                    </span>
                    <h2 id={`cat-title-${originalIndex}`} className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                      {cat.title}
                    </h2>
                    <span aria-hidden="true" className="hairline-x ml-2 hidden flex-1 sm:block" />
                  </div>
                  <Reveal>
                    <FaqList items={items} />
                  </Reveal>
                </section>
              ))
            ) : (
              <div className="surface-panel flex flex-col items-start rounded-3xl p-7 sm:p-9">
                <span className="icon-tile size-11">
                  <Search className="size-5" aria-hidden="true" />
                </span>
                <h2 className="font-display mt-5 text-xl font-bold tracking-tight text-foreground">
                  {es ? 'No encontramos preguntas para esa búsqueda.' : 'No questions match that search.'}
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                  {es
                    ? 'Probá con otra palabra o escribinos por nuestro canal oficial.'
                    : 'Try another keyword or write to us through our official channel.'}
                </p>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="btn-ghost mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium text-foreground"
                >
                  <X className="size-4 text-gold" aria-hidden="true" />
                  {es ? 'Limpiar búsqueda' : 'Clear search'}
                </button>
              </div>
            )}

            <Reveal>
              <div className="gold-rim gold-wash relative overflow-hidden rounded-3xl p-7 shadow-[0_34px_90px_-52px_rgba(214,175,98,0.45)] sm:p-9">
                <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-gold/10 blur-3xl" />
                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <span className="icon-tile size-12">
                      <MessageCircleQuestionMark className="size-5" aria-hidden="true" />
                    </span>
                    <h2 className="font-display mt-5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">{p.stillTitle}</h2>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base"><OfficialText>{p.stillText}</OfficialText></p>
                  </div>
                  <CtaLink href={TELEGRAM_URL} external event="cta_telegram" location="help" className="shrink-0">
                    <OfficialText focusable={false}>{t.cta.talk}</OfficialText>
                  </CtaLink>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  )
}
