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
    sources: [{url:'https://bitcoin.org/bitcoin.pdf',label:'Bitcoin whitepaper'},{url:'https://ethereum.org/roadmap/merge/',label:'Ethereum — The Merge'}]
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
    sources: [{url:'https://bitcoin.org/bitcoin.pdf',label:'Bitcoin whitepaper'},{url:'https://consumer.ftc.gov/articles/what-know-about-cryptocurrency-scams',label:'FTC — Cryptocurrency and scams'}]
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
function Illustration({kind}: {kind: string}) {
  const blocks = kind === 'proof-of-work'
  return <svg viewBox="0 0 320 156" className="h-full w-full" aria-hidden="true" fill="none">
    <g stroke="#d6af62" opacity=".13">{Array.from({length:9},(_,i)=><path key={'v'+i} d={'M '+(i*40)+' 0 V 156'}/>)}{Array.from({length:5},(_,i)=><path key={'h'+i} d={'M 0 '+(i*39)+' H 320'}/>)}</g>
    {blocks ? <g stroke="#d6af62" strokeWidth="1.5"><path d="M 84 78 H 140 M 180 78 H 236" strokeDasharray="5 5"/>{[64,160,256].map((x,i)=><g key={x}><rect x={x-25} y="53" width="50" height="50" rx="9" fill="#1e1b16"/><path d={'M '+(x-12)+' 72 H '+(x+12)+' M '+(x-12)+' 81 H '+(x+12)+' M '+(x-12)+' 90 H '+(x+3)} opacity={i===1?1:.5}/></g>)}</g> : <g stroke="#d6af62" strokeWidth="1.5"><rect x="71" y="28" width="178" height="100" rx="12" fill="#171611"/><path d="M 71 48 H 249 M 90 111 H 230" opacity=".4"/>{[0,1,2].map((i)=><g key={i}><rect x="91" y={58+i*16} width="9" height="9" rx="2"/><path d={'M 94 '+(62+i*16)+' l 2 2 l 4 -5 M 110 '+(62+i*16)+' H '+(216-i*22)}/></g>)}</g>}
  </svg>
}

export default async function Academy({params}: {params: Params}) {
  const p = await params
  const {lang, article} = getPage(p.lang, p.slug)
  const es = lang === 'es'
  const other = es ? 'en' : 'es'
  const base = '/academy/' + lang
  return <main lang={lang} className="min-h-screen bg-[#0b0b0e] text-white px-5 py-8 md:py-16">
    <div className="mx-auto max-w-5xl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d6af62]/30 pb-6">
        <Link href={base} className="text-[#d6af62] tracking-widest font-bold">BULLION <span className="text-gray-400">/</span> ACADEMY</Link>
        <Link href={'/academy/'+other+(article?'/'+article.slug:'')} hrefLang={other} className="rounded-full border border-[#d6af62]/30 px-4 py-2 text-sm">{es?'English':'Español'}</Link>
      </header>
      {article ? <article className="mx-auto max-w-3xl space-y-6 pt-10">
        <Link href={base} className="text-[#d6af62] text-sm">{es?'← Todas las guías':'← All guides'}</Link>
        <h1 className="text-3xl md:text-5xl font-bold leading-tight">{article[lang].title}</h1>
        <p className="text-lg text-[#d6af62]">{article[lang].description}</p>
        <div className="h-44 rounded-2xl border border-[#d6af62]/20 bg-[#141316] overflow-hidden"><Illustration kind={article.slug}/></div>
        {article[lang].paragraphs.map(p=><p key={p} className="text-base leading-relaxed text-gray-200">{p}</p>)}
        <h2 className="text-xl font-semibold">{es?'Fuentes para consultar':'Further reading'}</h2>
        <ul className="space-y-2">{article.sources.map(s=><li key={s.url}><a className="underline text-[#d6af62]" href={s.url}>{s.label}</a></li>)}</ul>
      </article> : <section className="pt-10 space-y-8">
        <div className="rounded-3xl border border-[#d6af62]/25 bg-gradient-to-br from-[#201b12] via-[#101014] to-[#0b0b0e] p-7 md:p-12">
          <p className="text-xs tracking-[.24em] text-[#d6af62] font-semibold">{es?'CENTRO DE CONOCIMIENTO':'KNOWLEDGE CENTER'}</p>
          <h1 className="mt-5 text-4xl md:text-6xl font-bold leading-tight">{es?'El conocimiento':'Knowledge'} <span className="text-[#d6af62]">{es?'es poder.':'is power.'}</span></h1>
          <p className="mt-5 max-w-2xl text-gray-300 leading-relaxed">{es?'Explorá cómo funciona la minería de criptomonedas, cómo se verifican las redes y qué considerar al evaluar herramientas digitales.':'Explore how cryptocurrency mining works, how networks are verified and what to consider when evaluating digital tools.'}</p>
          <a href="#guides" className="mt-6 inline-block rounded-lg bg-[#d6af62] px-5 py-3 text-sm font-bold text-[#0b0b0e]">{es?'Explorar guías':'Explore guides'}</a>
        </div>
        <h2 id="guides" className="text-2xl font-semibold">{es?'Guías esenciales':'Essential guides'}</h2>
      </section>}
      <section className="mt-6 grid gap-5 md:grid-cols-2" aria-label={es?'Guías recomendadas':'Recommended guides'}>
        {articles.filter(a=>a.slug!==article?.slug).map(a=><Link key={a.slug} href={base+'/'+a.slug} className="block overflow-hidden rounded-2xl border border-[#d6af62]/25 bg-[#101014] hover:border-[#d6af62] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d6af62]">
          <div className="h-40 border-b border-[#d6af62]/20"><Illustration kind={a.slug}/></div>
          <div className="p-6"><p className="text-xs tracking-widest text-[#d6af62]">{a.slug==='proof-of-work'?(es?'FUNDAMENTOS':'FUNDAMENTALS'):(es?'GUÍA PRÁCTICA':'PRACTICAL GUIDE')}</p><h2 className="mt-3 text-xl font-bold">{a[lang].title}</h2><p className="mt-3 text-gray-300 leading-relaxed text-sm">{a[lang].description}</p><p className="mt-5 text-sm font-semibold text-[#d6af62]">{es?'Leer guía →':'Read guide →'}</p></div>
        </Link>)}
      </section>
      <aside className="mt-10 rounded-2xl border border-[#d6af62]/30 bg-[#151311] p-6 md:p-8">
        <h2 className="text-xl font-bold text-[#d6af62]">{es?'Antes de contratar un servicio de minería':'Before purchasing a mining service'}</h2>
        <p className="mt-3 text-gray-200 leading-relaxed">{es?'La información de Academy no demuestra que BULLION realice minería real. No se ha verificado de forma independiente que sus cifras de actividad representen recompensas en cadena. Antes de pagar, solicitá documentación verificable sobre el funcionamiento, los costos, las simulaciones, las condiciones de retiro y los riesgos.':'Academy content does not establish that BULLION performs real mining. Its activity figures have not been independently verified as on-chain rewards. Before paying, request verifiable documentation of operations, costs, simulations, withdrawal terms and risks.'}</p>
        <Link href={base+'/mining-software-checklist'} className="mt-4 inline-block text-[#d6af62] underline">{es?'Ver lista de comprobación':'View verification checklist'}</Link>
      </aside>
      <footer className="mt-12 flex flex-wrap justify-between gap-4 border-t border-[#d6af62]/30 pt-6 text-sm text-gray-300"><Link href={base} className="font-semibold text-[#d6af62]">BULLION / ACADEMY</Link><span>{es?'Contenido educativo general; no constituye una promesa de rendimientos.':'General educational content; not a promise of returns.'}</span></footer>
    </div>
  </main>
}
