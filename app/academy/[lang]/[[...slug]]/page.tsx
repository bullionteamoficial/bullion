import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

const articles = [
  {
    slug: 'proof-of-work',
    en: { title: 'How does cryptocurrency mining work?', description: 'Understand proof of work, mining difficulty, hardware and the distinction between network rewards and dashboard figures.', paragraphs: [
      'Proof-of-work networks use computational work to compete for the opportunity to propose blocks. Bitcoin miners repeatedly hash candidate block headers, searching for a result below the network target. Other nodes independently verify the block and its transactions.',
      'Hashrate measures computational attempts per second, not money earned. Difficulty, electricity, equipment efficiency, pool fees and asset prices all influence the economics. Individual rewards are uncertain; a pool may distribute rewards according to its own published rules.',
      'Not every blockchain is mined. Ethereum mainnet switched to proof of stake in 2022, where validators rather than miners participate in consensus. A dashboard displaying ETH or another asset does not establish that the asset is being mined.',
      'Before paying for any mining service, ask how actual computational work is performed, what evidence verifies it, what fees apply, and whether displayed figures represent real, independently verifiable activity or a simulation. A software license or dashboard balance alone does not establish ownership of cryptocurrency or entitlement to withdrawals.'
    ] },
    es: { title: '¿Cómo funciona la minería de criptomonedas?', description: 'Entendé la prueba de trabajo, la dificultad, los equipos y la diferencia entre recompensas de red y cifras de un panel.', paragraphs: [
      'Las redes de prueba de trabajo utilizan cálculos para competir por la posibilidad de proponer bloques. Los mineros de Bitcoin calculan hashes de encabezados de bloques candidatos hasta encontrar un resultado inferior al objetivo de la red. Otros nodos verifican independientemente el bloque y sus transacciones.',
      'La tasa de hash mide intentos de cálculo por segundo, no dinero obtenido. La dificultad, la electricidad, la eficiencia de los equipos, las comisiones del pool y los precios influyen en los resultados. Las recompensas individuales son inciertas; un pool puede distribuirlas según sus propias reglas publicadas.',
      'No todas las cadenas se minan. Ethereum pasó a prueba de participación en 2022, donde intervienen validadores en lugar de mineros. Que un panel muestre ETH u otro activo no demuestra que se esté minando ese activo.',
      'Antes de pagar por un servicio, preguntá cómo se realizan los cálculos reales, qué pruebas los verifican, qué costos existen y si las cifras representan actividad real verificable independientemente o una simulación. Una licencia de software o un saldo en pantalla no demuestra por sí solo propiedad de criptomonedas ni derecho a retirar fondos.'
    ] },
    sources: [{url:'https://bitcoin.org/bitcoin.pdf',label:'Bitcoin whitepaper'},{url:'https://ethereum.org/developers/docs/consensus-mechanisms/pow/',label:'Ethereum — Proof of work'}]
  },
  {
    slug: 'mining-software-checklist',
    en: { title: 'Mining software and hardware: what to check', description: 'A practical checklist for comparing mining tools, costs and independently verifiable network activity.', paragraphs: [
      'Mining hardware performs computational work; mining software can configure equipment, coordinate work or monitor performance. An interface that reports activity is not necessarily a miner. Ask which hardware, pool and network are involved and how you can independently confirm the work.',
      'Compare the full cost: equipment, power, cooling, maintenance, recurring fees and pool charges. For hardware, daily electricity cost can be estimated by multiplying power in kilowatts by 24 hours and the local price per kilowatt-hour.',
      'Check the difference between estimated rewards, pending pool balances and confirmed on-chain transactions. Verify addresses and transaction identifiers on an independent blockchain explorer. An explorer can establish a transaction occurred but does not establish its economic source on its own.',
      'Avoid treating projected or simulated results as expected income. Review withdrawal terms, provider identity, refund conditions and independent evidence before sending money. No dashboard or subscription can guarantee mining profits.'
    ] },
    es: { title: 'Software y equipos de minería: qué comprobar', description: 'Una guía práctica para comparar herramientas de minería, costos y actividad de red verificable.', paragraphs: [
      'Los equipos de minería realizan cálculos; el software puede configurar equipos, coordinar trabajo o mostrar métricas. Una interfaz que informa actividad no necesariamente es un minero. Preguntá qué equipo, pool y red intervienen y cómo comprobar el trabajo de manera independiente.',
      'Compará el costo total: equipos, electricidad, refrigeración, mantenimiento, cuotas y comisiones del pool. Para equipos, el costo eléctrico diario se puede estimar multiplicando la potencia en kilovatios por 24 horas y el precio local del kilovatio-hora.',
      'Distinguí recompensas estimadas, saldos pendientes en un pool y transacciones confirmadas en cadena. Verificá direcciones e identificadores de transacciones en un explorador independiente. Un explorador demuestra que ocurrió una transacción, pero no demuestra por sí solo su origen económico.',
      'No interpretes resultados proyectados o simulados como ingresos esperados. Revisá las condiciones de retiro, identidad del proveedor, devoluciones y pruebas independientes antes de enviar dinero. Ningún panel ni suscripción garantiza ganancias de minería.'
    ] },
    sources: [{url:'https://bitcoin.org/bitcoin.pdf',label:'Bitcoin whitepaper'},{url:'https://www.investor.gov/protect-your-investments/fraud/how-avoid-fraud/what-you-can-do-avoid-investment-fraud',label:'Investor.gov — Fraud prevention'}]
  }
] as const

type Lang = 'en' | 'es'
type Params = Promise<{lang: string; slug?: string[]}>
function getPage(lang: string, slug?: string[]) {
  if (lang !== 'en' && lang !== 'es') notFound()
  if (slug && (slug.length !== 1 || !articles.some(a => a.slug === slug[0]))) notFound()
  return { lang: lang as Lang, article: articles.find(a => a.slug === slug?.[0]) }
}
export async function generateMetadata({params}: {params: Params}): Promise<Metadata> {
  const {lang, article} = getPage((await params).lang, (await params).slug)
  const suffix = article ? '/' + article.slug : ''
  const title = article ? article[lang].title : lang === 'es' ? 'Academia de minería y blockchain' : 'Mining and blockchain academy'
  const description = article ? article[lang].description : lang === 'es' ? 'Guías educativas sobre prueba de trabajo, tecnología blockchain y evaluación de herramientas de minería.' : 'Educational guides to proof of work, blockchain technology and evaluating mining tools.'
  return {title, description, alternates: {canonical: '/academy/' + lang + suffix, languages: {en:'/academy/en'+suffix,es:'/academy/es'+suffix,'x-default':'/academy/en'+suffix}},openGraph:{title,description,type:article?'article':'website',locale:lang==='es'?'es':'en',url:'/academy/'+lang+suffix}}
}
export default async function Academy({params}: {params: Params}) {
  const {lang, article} = getPage((await params).lang, (await params).slug)
  const es = lang === 'es'
  const other = es ? 'en' : 'es'
  const base = '/academy/' + lang
  return <main lang={lang} className="min-h-screen bg-[#0b0b0e] text-white px-5 py-12 md:py-20">
    <div className="mx-auto max-w-3xl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d6af62]/30 pb-6">
        <Link href={base} className="text-[#d6af62] tracking-widest font-bold">BULLION / ACADEMY</Link>
        <Link href={'/academy/'+other+(article?'/'+article.slug:'')} hrefLang={other} className="text-sm underline">{es?'English':'Español'}</Link>
      </header>
      {article ? <article className="space-y-6 pt-10">
        <Link href={base} className="text-[#d6af62] text-sm">{es?'← Todas las guías':'← All guides'}</Link>
        <h1 className="text-3xl md:text-5xl font-bold leading-tight">{article[lang].title}</h1>
        <p className="text-lg text-[#d6af62]">{article[lang].description}</p>
        {article[lang].paragraphs.map(p=><p key={p} className="text-base leading-relaxed text-gray-200">{p}</p>)}
        <h2 className="text-xl font-semibold">{es?'Fuentes para consultar':'Further reading'}</h2>
        <ul className="space-y-2">{article.sources.map(s=><li key={s.url}><a className="underline text-[#d6af62]" href={s.url}>{s.label}</a></li>)}</ul>
      </article> : <section className="pt-10 space-y-6">
        <h1 className="text-4xl md:text-6xl font-bold">{es?'Aprendé sobre minería y blockchain':'Learn about mining and blockchain'}</h1>
        <p className="text-gray-300">{es?'Guías educativas para comprender la tecnología, los costos y los riesgos.':'Educational guides to understand technology, costs and risks.'}</p>
        {articles.map(a=><Link key={a.slug} href={base+'/'+a.slug} className="block rounded-xl border border-[#d6af62]/30 p-6 hover:border-[#d6af62]"><h2 className="text-xl font-bold text-[#d6af62]">{a[lang].title}</h2><p className="mt-3 text-gray-200">{a[lang].description}</p></Link>)}
      </section>}
      <footer className="mt-12 border-t border-[#d6af62]/30 pt-6 text-sm text-gray-300">{es?'Contenido educativo general; no constituye una promesa de rendimientos.':'General educational content; not a promise of returns.'}</footer>
    </div>
  </main>
}
