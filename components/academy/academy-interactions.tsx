'use client'

import Link from 'next/link'
import { useEffect, useRef, type ComponentProps } from 'react'
import { useLanguage } from '@/components/language-provider'
import type { GuideId } from '@/lib/academy-content'
import type { Lang } from '@/lib/content'
import { captureBullionEvent, posthogAvailable } from '@/lib/posthog-lite'
import { trackCta, type CtaEvent } from '@/lib/analytics'

type LinkProps = Omit<ComponentProps<typeof Link>, 'onClick'>

export function AcademyLocaleLink({ locale, tracking, ...props }: LinkProps & {
  locale: Lang
  tracking?: { event: CtaEvent; location: string }
}) {
  const { setLang } = useLanguage()
  return <Link {...props} onClick={(event) => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setLang(locale)
    if (tracking) trackCta(tracking.event, tracking.location)
  }} />
}

export function AcademyRelatedLink({ locale, from, to, ...props }: LinkProps & { locale: Lang; from: GuideId; to: GuideId }) {
  return <Link {...props} onClick={() => captureBullionEvent('academy_related_click', {
    area: 'academy', location: `${locale}-${from}`, kind: `to-${to}`,
  })} />
}

function referrerCategory() {
  if (!document.referrer) return 'direct-or-unknown'
  try {
    const { origin, hostname } = new URL(document.referrer)
    if (origin === window.location.origin) return 'internal'
    if (/^(?:www\.)?(?:google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/i.test(hostname)) return 'search'
    return 'external'
  } catch {
    return 'direct-or-unknown'
  }
}

export function AcademyView({ locale, id }: { locale: Lang; id?: GuideId }) {
  const lastView = useRef<string>(null)
  useEffect(() => {
    if (!posthogAvailable()) return
    const location = `${locale}-${id ?? 'catalog'}`
    if (lastView.current === location) return
    lastView.current = location
    captureBullionEvent(id ? 'academy_article_view' : 'academy_catalog_view', {
      area: 'academy', location, kind: referrerCategory(),
    })
  }, [locale, id])
  return null
}
