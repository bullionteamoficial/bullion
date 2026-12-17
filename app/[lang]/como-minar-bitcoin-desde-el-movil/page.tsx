import type { Metadata } from 'next'
import Link from 'next/link'
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return { title: lang === 'es' ? 'Cómo minar Bitcoin desde el móvil' : 'How to mine Bitcoin from your phone', description: lang === 'es' ? 'Aprende cómo minar Bitcoin desde el móvil con cloud mining, sin hardware y desde 49$.' : 'Learn how to mine Bitcoin from your phone with cloud mining, no hardware and from $49.', alternates: { canonical: `/${lang}/como-minar-bitcoin-desde-el-movil`, languages: { es: '/es/como-minar-bitcoin-desde-el-movil', en: '/en/como-minar-bitcoin-desde-el-movil' } } }
}
export default async function MobileBitcoinPage({ params }: { params: Promise<{ lang: string }> }) {
  const es = (await params).lang === 'es'
  return <main className="mx-auto max-w-3xl px-5 pb-24 pt-36"><p className="eyebrow">BULLION · 01</p><h1 className="mt-4 font-display text-4xl font-extrabold text-foreground sm:text-6xl">{es ? 'Cómo minar Bitcoin desde el móvil' : 'How to mine Bitcoin from your phone'}</h1><p className="mt-6 text-lg leading-relaxed text-muted-foreground">{es ? 'Elige potencia, paga online y controla tu acceso cloud desde cualquier móvil. No compras hardware ni necesitas instalar equipos.' : 'Choose your power, pay online and manage your cloud access from any phone. No hardware or installation required.'}</p><Link className="btn-gold mt-8 inline-flex rounded-full px-6 py-3 font-semibold" href="/register">{es ? 'Crear cuenta y empezar desde 49$' : 'Create an account and start from $49'}</Link></main>
}
