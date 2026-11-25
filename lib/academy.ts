import type { Metadata, MetadataRoute } from 'next'
import type { Lang } from '@/lib/content'
import { guides, type AcademyGuide } from './academy-content'
import { SITE_URL } from './site'

export const academyLanguages = ['es', 'en'] as const
export const academyHeroImage = '/images/academy-hero.webp'

export const academyCopy = {
  es: {
    eyebrow: 'Centro de conocimiento',
    title: 'El conocimiento es poder.',
    lead: 'Siete guías para comprender la tecnología blockchain, sus redes y las herramientas del ecosistema cripto.',
    catalog: 'Guías esenciales.',
    read: 'Leer artículo',
    article: 'Artículo',
    back: 'Volver al catálogo',
    sources: 'Referencias técnicas',
    related: 'Artículos relacionados',
    language: 'Idioma',
    breadcrumbs: 'Ruta de navegación',
    home: 'Volver a BULLION',
    licenseLabel: 'Tu licencia BULLION',
    licenseTitle: 'Empieza a minar con BULLION',
    licenseDescription: 'Crea tu cuenta y elige tu licencia. Se activa cuando se confirma el pago.',
    licenseBuy: 'Comprar licencia',
    licenseRegister: 'Crear mi cuenta',
    skip: 'Saltar al contenido',
  },
  en: {
    eyebrow: 'Knowledge center',
    title: 'Knowledge is power.',
    lead: 'Seven guides to understand blockchain technology, networks and the tools of the crypto ecosystem.',
    catalog: 'Essential guides.',
    read: 'Read article',
    article: 'Article',
    back: 'Back to the catalog',
    sources: 'Technical references',
    related: 'Related articles',
    language: 'Language',
    breadcrumbs: 'Breadcrumb',
    home: 'Back to BULLION',
    licenseLabel: 'Your BULLION license',
    licenseTitle: 'Start mining with BULLION',
    licenseDescription: 'Create your account and choose your license. It activates once payment is confirmed.',
    licenseBuy: 'Buy a license',
    licenseRegister: 'Create my account',
    skip: 'Skip to content',
  },
} satisfies Record<Lang, Record<string, string>>

export function isAcademyLanguage(value: string): value is Lang {
  return value === 'es' || value === 'en'
}

export function academyPath(lang: Lang, guide?: AcademyGuide) {
  return `/academy/${lang}${guide ? `/${guide[lang].slug}` : ''}`
}

export function getAcademyGuide(lang: Lang, slug: string) {
  return guides.find((guide) => guide[lang].slug === slug)
}

export function relatedGuides(guide: AcademyGuide) {
  return guide.related.flatMap((id) => guides.filter((entry) => entry.id === id))
}

function absolute(path: string) {
  return new URL(path, SITE_URL).href
}

function languageAlternates(guide?: AcademyGuide) {
  return { es: absolute(academyPath('es', guide)), en: absolute(academyPath('en', guide)) }
}

// Flip only after editorial and commercial transparency sign-off, never in a preview.
const academyIndexingApproved = false
const academyIndexable = academyIndexingApproved && process.env.VERCEL_ENV === 'production'

export function academyMetadata(lang: Lang, guide?: AcademyGuide): Metadata {
  const article = guide?.[lang]
  const title = article?.title ?? `BULLION Academy — ${academyCopy[lang].title}`
  const description = article?.description ?? academyCopy[lang].lead
  const url = absolute(academyPath(lang, guide))
  const sharedGraph = {
    title,
    description,
    url,
    siteName: 'BULLION Academy',
    locale: lang === 'es' ? 'es_ES' : 'en_US',
    alternateLocale: lang === 'es' ? 'en_US' : 'es_ES',
    images: [{ url: absolute(academyHeroImage), width: 960, height: 717, alt: 'BULLION Academy' }],
  }

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: languageAlternates(guide) },
    robots: { index: academyIndexable, follow: academyIndexable },
    openGraph: guide ? { ...sharedGraph, type: 'article' } : { ...sharedGraph, type: 'website' },
  }
}

export function academyStructuredData(lang: Lang, guide: AcademyGuide) {
  const catalog = absolute(academyPath(lang))
  const article = absolute(academyPath(lang, guide))
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: guide[lang].title,
        description: guide[lang].description,
        inLanguage: lang,
        mainEntityOfPage: article,
        publisher: { '@type': 'Organization', name: 'BULLION', url: SITE_URL },
        citation: guide.sources,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'BULLION Academy', item: catalog },
          { '@type': 'ListItem', position: 2, name: guide[lang].title, item: article },
        ],
      },
    ],
  }
}

export function academySitemap(): MetadataRoute.Sitemap {
  if (!academyIndexable) return []
  return academyLanguages.flatMap((lang) => [undefined, ...guides].map((guide) => ({
    url: absolute(academyPath(lang, guide)),
    alternates: { languages: languageAlternates(guide) },
  })))
}
