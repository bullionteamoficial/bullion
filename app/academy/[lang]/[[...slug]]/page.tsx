import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { AcademyArticle } from '@/components/academy/academy-article'
import { AcademyCatalog } from '@/components/academy/academy-catalog'
import { AcademyShell } from '@/components/academy/academy-shell'
import { academyMetadata, getAcademyGuide, isAcademyLanguage } from '@/lib/academy'

type AcademyPageProps = { params: Promise<{ lang: string; slug?: string[] }> }

async function resolveGuide(params: AcademyPageProps['params']) {
  const { lang, slug } = await params
  if (!isAcademyLanguage(lang)) notFound()
  if (!slug?.length) return { locale: lang }
  if (slug.length !== 1) notFound()
  const guide = getAcademyGuide(lang, slug[0])
  if (!guide) notFound()
  return { locale: lang, guide }
}

export async function generateMetadata({ params }: AcademyPageProps): Promise<Metadata> {
  const { locale, guide } = await resolveGuide(params)
  return academyMetadata(locale, guide)
}

export default async function AcademyPage({ params }: AcademyPageProps) {
  const { locale, guide } = await resolveGuide(params)
  const nonce = (await headers()).get('x-nonce') ?? undefined
  return (
    <AcademyShell locale={locale} guide={guide}>
      {guide ? <AcademyArticle locale={locale} guide={guide} nonce={nonce} /> : <AcademyCatalog locale={locale} />}
    </AcademyShell>
  )
}
