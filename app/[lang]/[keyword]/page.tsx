import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

const pages = {
  'cloud-mining-barato': {
    es: ['Cloud mining barato desde 49$', 'Empieza con una licencia clara: 49$ el primer mes, potencia incluida y checkout con cripto o tarjeta. Sin permanencia.', 'Empezar desde 49$'],
    en: ['Affordable cloud mining from $49', 'Start with clear pricing: $49 for the first month, power included and crypto or card checkout. No lock-in.', 'Start from $49'],
  },
  'minar-bitcoin-sin-hardware': {
    es: ['Minar Bitcoin sin hardware', 'Accede a infraestructura cloud desde el móvil. Sin comprar ASIC, sin ruido y sin configurar equipos en casa.', 'Crear mi cuenta'],
    en: ['Mine Bitcoin without hardware', 'Access cloud infrastructure from your phone. No ASIC purchase, noise or home setup.', 'Create my account'],
  },
  'affordable-cloud-mining': {
    es: ['Cloud mining barato desde 49$', 'Empieza con una licencia clara: 49$ el primer mes, potencia incluida y checkout con cripto o tarjeta. Sin permanencia.', 'Empezar desde 49$'],
    en: ['Affordable cloud mining from $49', 'Start with clear pricing: $49 for the first month, power included and crypto or card checkout. No lock-in.', 'Start from $49'],
  },
  'mine-bitcoin-without-hardware': {
    es: ['Minar Bitcoin sin hardware', 'Accede a infraestructura cloud desde el móvil. Sin comprar ASIC, sin ruido y sin configurar equipos en casa.', 'Crear mi cuenta'],
    en: ['Mine Bitcoin without hardware', 'Access cloud infrastructure from your phone. No ASIC purchase, noise or home setup.', 'Create my account'],
  },
  'how-to-mine-bitcoin-from-mobile': {
    es: ['Cómo minar Bitcoin desde el móvil', 'Aprende cómo minar Bitcoin desde el móvil con cloud mining, sin hardware y desde 49$.', 'Crear cuenta y empezar desde 49$'],
    en: ['How to mine Bitcoin from your phone', 'Learn how to mine Bitcoin from your phone with cloud mining, no hardware and from $49.', 'Create an account and start from $49'],
  },
} as const

const esSlug = (keyword: string) =>
  keyword === 'how-to-mine-bitcoin-from-mobile' ? 'como-minar-bitcoin-desde-el-movil' :
  keyword === 'affordable-cloud-mining' ? 'cloud-mining-barato' :
  keyword === 'mine-bitcoin-without-hardware' ? 'minar-bitcoin-sin-hardware' : keyword
const enSlug = (keyword: string) =>
  keyword === 'como-minar-bitcoin-desde-el-movil' ? 'how-to-mine-bitcoin-from-mobile' :
  keyword === 'cloud-mining-barato' ? 'affordable-cloud-mining' :
  keyword === 'minar-bitcoin-sin-hardware' ? 'mine-bitcoin-without-hardware' : keyword

export function generateStaticParams() {
  return [
    { lang: 'en', keyword: 'how-to-mine-bitcoin-from-mobile' },
    { lang: 'es', keyword: 'cloud-mining-barato' },
    { lang: 'en', keyword: 'affordable-cloud-mining' },
    { lang: 'es', keyword: 'minar-bitcoin-sin-hardware' },
    { lang: 'en', keyword: 'mine-bitcoin-without-hardware' },
  ]
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; keyword: string }> }): Promise<Metadata> {
  const { lang, keyword } = await params
  const copy = pages[keyword as keyof typeof pages]?.[lang as 'es' | 'en']
  if (lang !== 'es' && lang !== 'en' || !copy) notFound()
  return { title: copy?.[0] ?? 'Bullion cloud mining', description: copy?.[1], alternates: { canonical: `/${lang}/${keyword}`, languages: { es: `/es/${esSlug(keyword)}`, en: `/en/${enSlug(keyword)}` } } }
}

export default async function KeywordPage({ params }: { params: Promise<{ lang: string; keyword: string }> }) {
  const { lang, keyword } = await params
  const copy = pages[keyword as keyof typeof pages]?.[lang as 'es' | 'en']
  if (lang !== 'es' && lang !== 'en' || !copy) notFound()
  return <main className="mx-auto max-w-3xl px-5 pb-24 pt-36"><p className="eyebrow">BULLION · CLOUD MINING</p><h1 className="mt-4 font-display text-4xl font-extrabold text-foreground sm:text-6xl">{copy[0]}</h1><p className="mt-6 text-lg leading-relaxed text-muted-foreground">{copy[1]}</p><Link className="btn-gold mt-8 inline-flex rounded-full px-6 py-3 font-semibold" href="/register">{copy[2]}</Link></main>
}
