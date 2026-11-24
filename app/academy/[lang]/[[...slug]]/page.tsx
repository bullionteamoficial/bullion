import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

type Lang = 'es' | 'en'
type Article = { n: number; lang: Lang; title: string; slug: string; description: string; sections: string[][]; sources: string[][] }
const articles: Article[] = [
  {
    "n": 1,
    "lang": "es",
    "title": "Minería de criptomonedas: qué es y cómo funciona",
    "slug": "mineria-criptomonedas",
    "description": "Aprende qué es la minería de criptomonedas, qué hacen los mineros y cómo se incorporan nuevos bloques a una blockchain.",
    "sections": [
      [
        "¿Qué es la minería?",
        "En una red de prueba de trabajo (Proof of Work), la minería es el proceso de competir para añadir un bloque válido. Los mineros usan equipos informáticos que realizan cálculos repetidos. No están extrayendo objetos físicos: están participando en un protocolo digital."
      ],
      [
        "Del envío al bloque",
        "Una transacción se difunde a la red. Los mineros reúnen transacciones y prueban distintas entradas hasta encontrar un hash que cumpla el objetivo de dificultad. Otros nodos comprueban el bloque antes de aceptarlo. En Bitcoin, el bloque válido puede incluir una recompensa y comisiones."
      ],
      [
        "Minería individual y pools",
        "Un pool agrupa la capacidad de varios participantes y distribuye recompensas según sus reglas. La producción de bloques es competitiva; no existe una cantidad fija de criptomonedas garantizada por tener un programa instalado."
      ]
    ],
    "sources": [
      [
        "Bitcoin.org",
        "https://bitcoin.org/en/how-it-works"
      ],
      [
        "Bitcoin Developer Guide",
        "https://developer.bitcoin.org/devguide/mining.html"
      ]
    ]
  },
  {
    "n": 1,
    "lang": "en",
    "title": "Cryptocurrency mining: what it is and how it works",
    "slug": "crypto-mining",
    "description": "Learn what cryptocurrency mining is, what miners do and how new blocks are added to a blockchain.",
    "sections": [
      [
        "What is mining?",
        "In a proof-of-work network, mining is the competition to add a valid block. Miners use computing equipment to perform repeated calculations. Rather than extracting physical objects, they participate in a digital protocol."
      ],
      [
        "From transaction to block",
        "A transaction is broadcast to the network. Miners collect transactions and try different inputs until a hash meets the difficulty target. Other nodes verify the block before accepting it. In Bitcoin, a valid block can include a reward and transaction fees."
      ],
      [
        "Solo mining and pools",
        "A pool combines participants’ computing power and distributes rewards according to its rules. Block production is competitive; installing software does not guarantee a fixed amount of cryptocurrency."
      ]
    ],
    "sources": [
      [
        "Bitcoin.org",
        "https://bitcoin.org/en/how-it-works"
      ],
      [
        "Bitcoin Developer Guide",
        "https://developer.bitcoin.org/devguide/mining.html"
      ]
    ]
  },
  {
    "n": 2,
    "lang": "es",
    "title": "¿Cómo funciona Bitcoin? Guía para principiantes",
    "slug": "como-funciona-bitcoin",
    "description": "Descubre cómo Bitcoin registra transacciones, utiliza firmas digitales y protege su historial mediante una red distribuida.",
    "sections": [
      [
        "Una red sin administrador central",
        "Bitcoin comenzó a operar en 2009. Su protocolo permite transferir valor sin depender de una única base de datos central. Los nodos verifican las reglas y conservan o consultan el historial según su función."
      ],
      [
        "¿Cómo se realiza una transacción?",
        "La billetera construye una transacción y la autoriza mediante firmas digitales. La red verifica que los fondos puedan gastarse y que se respeten las reglas. Cuando la transacción se incluye en un bloque, obtiene su primera confirmación."
      ],
      [
        "Por qué importa la blockchain",
        "Cada bloque referencia al anterior. Alterar el historial exige rehacer trabajo y competir con la cadena que sigue creciendo. Las confirmaciones adicionales reducen la probabilidad de una reorganización, aunque no constituyen una garantía absoluta."
      ]
    ],
    "sources": [
      [
        "Bitcoin.org",
        "https://bitcoin.org/en/how-it-works"
      ],
      [
        "Bitcoin Developer Guide",
        "https://developer.bitcoin.org/devguide/mining.html"
      ]
    ]
  },
  {
    "n": 2,
    "lang": "en",
    "title": "How does Bitcoin work? A beginner’s guide",
    "slug": "how-bitcoin-works",
    "description": "Discover how Bitcoin records transactions, uses digital signatures and protects its history through a distributed network.",
    "sections": [
      [
        "A network without a central administrator",
        "Bitcoin began operating in 2009. Its protocol allows value to be transferred without relying on a single central database. Nodes verify the rules and retain or consult the history depending on their role."
      ],
      [
        "How is a transaction made?",
        "A wallet constructs a transaction and authorizes it with digital signatures. The network verifies that the funds can be spent and that the rules are followed. Once included in a block, the transaction receives its first confirmation."
      ],
      [
        "Why the blockchain matters",
        "Each block references the previous one. Changing the history requires redoing work and competing with the growing chain. Additional confirmations reduce the chance of a reorganization, but are not an absolute guarantee."
      ]
    ],
    "sources": [
      [
        "Bitcoin.org",
        "https://bitcoin.org/en/how-it-works"
      ],
      [
        "Bitcoin Developer Guide",
        "https://developer.bitcoin.org/devguide/mining.html"
      ]
    ]
  },
  {
    "n": 3,
    "lang": "es",
    "title": "Seis redes blockchain: BTC, ETH, LTC, DOGE, SOL y XMR",
    "slug": "redes-blockchain",
    "description": "Compara seis redes blockchain y conoce sus diferencias en consenso, aplicaciones y características.",
    "sections": [
      [
        "Bitcoin y Litecoin",
        "Bitcoin (BTC) emplea prueba de trabajo con SHA-256. Litecoin (LTC) también usa prueba de trabajo, con Scrypt y un intervalo objetivo de bloque más corto."
      ],
      [
        "Dogecoin y Monero",
        "Dogecoin (DOGE) usa Scrypt y admite minería combinada con Litecoin. Monero (XMR) emplea RandomX, diseñado para favorecer equipos de propósito general, y cuenta con mecanismos de privacidad en sus transacciones."
      ],
      [
        "Ethereum y Solana",
        "Ethereum (ETH) utiliza prueba de participación desde septiembre de 2022; ya no se mina ETH en su red principal. Solana (SOL) combina participación con un mecanismo de orden temporal denominado Proof of History. Sus validadores no realizan minería de prueba de trabajo."
      ],
      [
        "Un ecosistema tecnológico diverso",
        "Cada red blockchain cuenta con sus propias características, protocolos y aplicaciones. Conocer sus diferencias permite comprender mejor la diversidad y evolución del ecosistema de las criptomonedas."
      ]
    ],
    "sources": [
      [
        "Bitcoin.org",
        "https://bitcoin.org/en/how-it-works"
      ],
      [
        "Ethereum — The Merge",
        "https://ethereum.org/roadmap/merge/"
      ],
      [
        "Solana — Proof of History",
        "https://solana.com/news/proof-of-history"
      ],
      [
        "Dogecoin — Mining",
        "https://dogecoin.com/dogepedia/articles/what-is-a-miner/"
      ],
      [
        "Monero — RandomX",
        "https://web.getmonero.org/resources/moneropedia/randomx.html"
      ]
    ]
  },
  {
    "n": 3,
    "lang": "en",
    "title": "Six blockchain networks: BTC, ETH, LTC, DOGE, SOL and XMR",
    "slug": "blockchain-networks",
    "description": "Compare six blockchain networks and learn their differences in consensus, uses and features.",
    "sections": [
      [
        "Bitcoin and Litecoin",
        "Bitcoin (BTC) uses SHA-256 proof of work. Litecoin (LTC) also uses proof of work, with Scrypt and a shorter target block interval."
      ],
      [
        "Dogecoin and Monero",
        "Dogecoin (DOGE) uses Scrypt and supports merged mining with Litecoin. Monero (XMR) uses RandomX, designed to favor general-purpose hardware, and provides transaction privacy mechanisms."
      ],
      [
        "Ethereum and Solana",
        "Ethereum (ETH) has used proof of stake since September 2022; ETH is no longer mined on its mainnet. Solana (SOL) combines staking with a time-ordering mechanism called Proof of History. Its validators do not perform proof-of-work mining."
      ],
      [
        "A diverse technological ecosystem",
        "Each blockchain network has its own features, protocols and applications. Understanding these differences helps explain the diversity and evolution of the cryptocurrency ecosystem."
      ]
    ],
    "sources": [
      [
        "Bitcoin.org",
        "https://bitcoin.org/en/how-it-works"
      ],
      [
        "Ethereum — The Merge",
        "https://ethereum.org/roadmap/merge/"
      ],
      [
        "Solana — Proof of History",
        "https://solana.com/news/proof-of-history"
      ],
      [
        "Dogecoin — Mining",
        "https://dogecoin.com/dogepedia/articles/what-is-a-miner/"
      ],
      [
        "Monero — RandomX",
        "https://web.getmonero.org/resources/moneropedia/randomx.html"
      ]
    ]
  },
  {
    "n": 4,
    "lang": "es",
    "title": "Hashrate: qué es el poder de procesamiento",
    "slug": "hashrate-potencia",
    "description": "Entiende qué es un hash, cómo se mide el hashrate y qué representa la dificultad de minería.",
    "sections": [
      [
        "Hash y hashrate",
        "Un hash es el resultado de una función que transforma datos en una salida de longitud definida. El hashrate expresa cuántos intentos de hash se realizan por segundo. Por ejemplo, 1 TH/s equivale a un billón de hashes por segundo."
      ],
      [
        "Potencia y dificultad",
        "En Bitcoin, la dificultad se ajusta periódicamente para mantener un ritmo objetivo de producción de bloques. A mayor capacidad de cálculo propia, aumenta la proporción de intentos que aporta un minero, pero también importa la capacidad total de la red."
      ],
      [
        "Cómo interpretar las métricas",
        "El hashrate es una métrica fundamental para comprender la capacidad de procesamiento en las redes de prueba de trabajo. Se expresa en unidades como KH/s, MH/s, GH/s y TH/s, según la escala computacional y el algoritmo utilizado. Las cifras de algoritmos diferentes no son directamente comparables."
      ]
    ],
    "sources": [
      [
        "Bitcoin.org",
        "https://bitcoin.org/en/how-it-works"
      ],
      [
        "Bitcoin Developer Guide",
        "https://developer.bitcoin.org/devguide/mining.html"
      ],
      [
        "Dogecoin — Mining",
        "https://dogecoin.com/dogepedia/articles/what-is-a-miner/"
      ]
    ]
  },
  {
    "n": 4,
    "lang": "en",
    "title": "Hashrate: what computing power means",
    "slug": "hashrate-computing-power",
    "description": "Understand hashes, hashrate units and what mining difficulty represents.",
    "sections": [
      [
        "Hash and hashrate",
        "A hash is the output of a function that transforms data into a fixed-length result. Hashrate measures hash attempts per second. For example, 1 TH/s equals one trillion hashes per second."
      ],
      [
        "Power and difficulty",
        "In Bitcoin, difficulty adjusts periodically to maintain a target pace of block production. More computing capacity increases a miner’s share of attempts, but the network’s total capacity also matters."
      ],
      [
        "How to interpret metrics",
        "Hashrate is a fundamental measure of computing capacity in proof-of-work networks. It is expressed in units such as KH/s, MH/s, GH/s and TH/s, depending on computing scale and the algorithm. Figures from different algorithms are not directly comparable."
      ]
    ],
    "sources": [
      [
        "Bitcoin.org",
        "https://bitcoin.org/en/how-it-works"
      ],
      [
        "Bitcoin Developer Guide",
        "https://developer.bitcoin.org/devguide/mining.html"
      ],
      [
        "Dogecoin — Mining",
        "https://dogecoin.com/dogepedia/articles/what-is-a-miner/"
      ]
    ]
  },
  {
    "n": 5,
    "lang": "es",
    "title": "Software de minería digital: tipos y funciones",
    "slug": "software-mineria-digital",
    "description": "Conoce las diferencias entre programas de minería, herramientas de monitoreo, pools y simuladores.",
    "sections": [
      [
        "Programas y equipos",
        "El software de minería coordina el trabajo de hardware compatible con un algoritmo. Puede conectarse a un pool, recibir tareas y devolver resultados. Un ASIC es un dispositivo especializado; algunas redes también admiten otros tipos de procesadores."
      ],
      [
        "Monitoreo y administración",
        "Un panel puede mostrar temperatura, hashrate, conexiones y errores cuando recibe mediciones reales del equipo. Un panel de práctica o simulación permite explorar conceptos y controles mediante datos generados."
      ],
      [
        "Dashboard y experiencia de usuario",
        "Los dashboards permiten organizar información, visualizar métricas y acceder a diferentes herramientas desde una interfaz centralizada. Su diseño facilita la navegación y la interpretación de los datos disponibles."
      ]
    ],
    "sources": [
      [
        "Bitcoin Developer Guide",
        "https://developer.bitcoin.org/devguide/mining.html"
      ],
      [
        "Dogecoin — Mining",
        "https://dogecoin.com/dogepedia/articles/what-is-a-miner/"
      ]
    ]
  },
  {
    "n": 5,
    "lang": "en",
    "title": "Crypto mining software: types and functions",
    "slug": "crypto-mining-software",
    "description": "Learn the differences between mining programs, monitoring tools, pools and simulators.",
    "sections": [
      [
        "Software and equipment",
        "Mining software coordinates hardware compatible with an algorithm. It may connect to a pool, receive tasks and return results. An ASIC is a specialized device; some networks also support other types of processors."
      ],
      [
        "Monitoring and management",
        "A dashboard may display temperature, hashrate, connections and errors when it receives real equipment measurements. A practice or simulation dashboard lets users explore concepts and controls using generated data."
      ],
      [
        "Dashboards and user experience",
        "Dashboards organize information, visualize metrics and provide access to different tools through a central interface. Their design makes navigation and interpretation of the available data easier."
      ]
    ],
    "sources": [
      [
        "Bitcoin Developer Guide",
        "https://developer.bitcoin.org/devguide/mining.html"
      ],
      [
        "Dogecoin — Mining",
        "https://dogecoin.com/dogepedia/articles/what-is-a-miner/"
      ]
    ]
  },
  {
    "n": 6,
    "lang": "es",
    "title": "USDT y BEP20: conceptos esenciales",
    "slug": "usdt-bep20",
    "description": "Aprende qué es USDT, qué significa BEP20 y cómo identificar la red correcta de una transferencia.",
    "sections": [
      [
        "¿Qué es USDT?",
        "USDT es un token que busca mantener un valor cercano al dólar estadounidense. Existen versiones en distintas redes. Su precio puede desviarse de ese objetivo y el token no es un depósito bancario."
      ],
      [
        "Qué significa BEP20",
        "BEP20 es un estándar para tokens fungibles en BNB Smart Chain. La red permite transferir tokens y ejecutar aplicaciones mediante contratos inteligentes. Habitualmente, las comisiones de la red se pagan en BNB."
      ],
      [
        "Antes de enviar tokens",
        "Comprueba que el remitente y el destinatario utilicen la misma red, que el token sea el correcto y que la dirección pertenezca al destinatario. Revisa la comisión y las condiciones del servicio. Una dirección de apariencia similar no garantiza compatibilidad; no envíes fondos si tienes dudas."
      ]
    ],
    "sources": [
      [
        "Tether — Supported protocols",
        "https://tether.to/en/supported-protocols/"
      ],
      [
        "BNB Smart Chain — Documentation",
        "https://docs.bnbchain.org/bnb-smart-chain/introduction/"
      ]
    ]
  },
  {
    "n": 6,
    "lang": "en",
    "title": "USDT and BEP20: essential concepts",
    "slug": "usdt-bep20",
    "description": "Learn what USDT is, what BEP20 means and how to identify the correct transfer network.",
    "sections": [
      [
        "What is USDT?",
        "USDT is a token designed to stay close to the value of the US dollar. Versions exist across different networks. Its price may deviate from that target, and it is not a bank deposit."
      ],
      [
        "What BEP20 means",
        "BEP20 is a standard for fungible tokens on BNB Smart Chain. The network supports token transfers and applications through smart contracts. Network fees are commonly paid in BNB."
      ],
      [
        "Before sending tokens",
        "Check that sender and recipient use the same network, that the token is correct and that the address belongs to the recipient. Review fees and service terms. Similar-looking addresses do not guarantee compatibility; do not send funds if you are unsure."
      ]
    ],
    "sources": [
      [
        "Tether — Supported protocols",
        "https://tether.to/en/supported-protocols/"
      ],
      [
        "BNB Smart Chain — Documentation",
        "https://docs.bnbchain.org/bnb-smart-chain/introduction/"
      ]
    ]
  },
  {
    "n": 7,
    "lang": "es",
    "title": "Wallets de criptomonedas: cómo funcionan",
    "slug": "wallet-criptomonedas",
    "description": "Descubre qué son las wallets, las direcciones públicas, las claves privadas y las frases de recuperación.",
    "sections": [
      [
        "Qué hace una wallet",
        "Una billetera permite gestionar las credenciales necesarias para consultar activos y autorizar transacciones. Los activos se registran en la blockchain; la aplicación facilita la interacción con ella."
      ],
      [
        "Custodia y autocustodia",
        "Una wallet de custodia delega la gestión de las claves a un proveedor. Una de autocustodia permite al titular controlarlas directamente. Las billeteras de hardware pueden mantener claves aisladas de un dispositivo conectado."
      ],
      [
        "Direcciones y seguridad",
        "Una dirección de recepción puede compartirse para recibir activos. Una clave privada o frase de recuperación no debe compartirse: puede permitir que otra persona controle los fondos. Guarda copias seguras fuera de chats y correo, y comprueba siempre la red y el destinatario antes de firmar."
      ]
    ],
    "sources": [
      [
        "Bitcoin.org",
        "https://bitcoin.org/en/how-it-works"
      ],
      [
        "Bitcoin.org — FAQ",
        "https://bitcoin.org/en/faq"
      ]
    ]
  },
  {
    "n": 7,
    "lang": "en",
    "title": "Crypto wallets: how they work",
    "slug": "crypto-wallets",
    "description": "Discover wallets, public addresses, private keys and recovery phrases.",
    "sections": [
      [
        "What a wallet does",
        "A wallet manages the credentials needed to view assets and authorize transactions. Assets are recorded on a blockchain; the application makes interacting with that network easier."
      ],
      [
        "Custody and self-custody",
        "A custodial wallet delegates key management to a provider. A self-custodial wallet lets the owner manage keys directly. Hardware wallets can isolate keys from an internet-connected device."
      ],
      [
        "Addresses and security",
        "A receiving address can be shared to receive assets. Never share a private key or recovery phrase: it may let someone else control your funds. Keep secure backups outside chats and email, and verify the network and recipient before signing."
      ]
    ],
    "sources": [
      [
        "Bitcoin.org",
        "https://bitcoin.org/en/how-it-works"
      ],
      [
        "Bitcoin.org — FAQ",
        "https://bitcoin.org/en/faq"
      ]
    ]
  }
]

const ui = {
  es: { eyebrow: 'Centro de conocimiento', hero: 'El conocimiento es poder.', desc: 'Siete guías para comprender la tecnología blockchain, sus redes y las herramientas del ecosistema cripto.', guides: 'Guías esenciales', read: 'Leer artículo', back: '← Todas las guías', related: 'Seguí aprendiendo', sources: 'Fuentes técnicas', note: 'Estas guías explican tecnología general. Los HITS del panel de BULLION se generan mediante cálculos simulados; esas cifras no constituyen una verificación independiente de minería real ni de fondos disponibles.' },
  en: { eyebrow: 'Knowledge center', hero: 'Knowledge is power.', desc: 'Seven guides to understand blockchain technology, networks and the tools of the crypto ecosystem.', guides: 'Essential guides', read: 'Read article', back: '← All guides', related: 'Keep learning', sources: 'Technical references', note: 'These guides explain general technology. HITS in the BULLION dashboard are generated through simulated calculations; those figures do not independently verify real mining or available funds.' },
}
type Params = Promise<{ lang: string; slug?: string[] }>
function path(lang: Lang, article?: Article) { return '/academy/' + lang + (article ? '/' + article.slug : '') }
function resolve(p: { lang: string; slug?: string[] }) {
  if (p.lang !== 'es' && p.lang !== 'en') notFound()
  const lang = p.lang as Lang
  const article = p.slug?.length === 1 ? articles.find(a => a.lang === lang && a.slug === p.slug?.[0]) : undefined
  if (p.slug?.length && !article) notFound()
  return { lang, article }
}
export function generateStaticParams() {
  return (['es', 'en'] as Lang[]).flatMap(lang => [{lang, slug: [] as string[]}, ...articles.filter(a=>a.lang===lang).map(a=>({lang,slug:[a.slug]}))])
}
export async function generateMetadata({params}: {params: Params}): Promise<Metadata> {
  const {lang, article} = resolve(await params)
  const other = lang === 'es' ? 'en' : 'es'
  const twin = article ? articles.find(a=>a.lang===other && a.n===article.n) : undefined
  const title = article?.title ?? (lang==='es'?'Academia de blockchain':'Blockchain academy')
  const description = article?.description ?? ui[lang].desc
  return {title, description, robots:{index:false,follow:false}, alternates:{canonical:path(lang,article),languages:{[lang]:path(lang,article),[other]:path(other,twin)}},openGraph:{title,description,type:article?'article':'website',url:path(lang,article),locale:lang==='es'?'es':'en',images:[]}}
}
function Art({n}: {n:number}) {
  return <div className="flex h-28 items-center justify-center border-b border-[#383025] bg-gradient-to-br from-[#1b1a17] to-[#292115]" aria-hidden="true">
    <svg viewBox="0 0 120 80" className="h-20 w-28" fill="none" stroke="#dfbf77" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      {n===1?<><rect x="14" y="23" width="30" height="30" rx="5"/><rect x="76" y="23" width="30" height="30" rx="5"/><path d="M44 38H76" strokeDasharray="4 4"/></>:null}
      {n===2?<><circle cx="60" cy="40" r="31"/><path d="M52 20V60M52 23H65Q80 23 70 39Q85 55 65 57H52M59 15V23M59 57V65"/></>:null}
      {n===3?<><path d="M60 40L26 17M60 40L94 17M60 40L26 63M60 40L94 63"/><circle cx="60" cy="40" r="10"/><circle cx="26" cy="17" r="7"/><circle cx="94" cy="17" r="7"/><circle cx="26" cy="63" r="7"/><circle cx="94" cy="63" r="7"/></>:null}
      {n===4?<path d="M12 64H108M22 56V44M42 56V34M62 56V18M82 56V27M102 56V10" strokeWidth="5"/>:null}
      {n===5?<><rect x="12" y="13" width="96" height="52" rx="6"/><path d="M12 25H108M25 49L43 38L57 45L79 30L95 35M45 73H75M60 65V73"/></>:null}
      {n===6?<><circle cx="43" cy="40" r="25"/><circle cx="77" cy="40" r="25"/><path d="M34 32H52M43 32V51M70 33H84M70 47H84"/></>:null}
      {n===7?<><rect x="17" y="20" width="86" height="45" rx="8"/><path d="M17 25L82 10V20"/><rect x="74" y="35" width="29" height="18" rx="5"/><circle cx="83" cy="44" r="2"/></>:null}
    </svg>
  </div>
}
function Tile({a}: {a: Article}) {
  return <Link href={path(a.lang,a)} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#37332d] bg-[#151619] hover:border-[#dfbf77] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#dfbf77]">
    <Art n={a.n}/>
    <div className="flex flex-1 flex-col p-5">
      <span className="text-xs font-bold tracking-widest text-[#e4bf72]">0{a.n}</span>
      <h3 className="mt-2 text-xl font-semibold leading-snug text-[#f2f0ea]">{a.title}</h3>
      <p className="mb-5 mt-2 text-sm leading-relaxed text-[#bbb8b1]">{a.description}</p>
      <span className="mt-auto text-sm font-semibold text-[#e3c17b]">{ui[a.lang].read} →</span>
    </div>
  </Link>
}
export default async function Academy({params}: {params: Params}) {
  const {lang, article} = resolve(await params)
  const t = ui[lang]
  const other = lang === 'es' ? 'en' : 'es'
  const twin = article ? articles.find(a=>a.lang===other && a.n===article.n) : undefined
  const list = articles.filter(a=>a.lang===lang)
  return <main lang={lang} className="min-h-screen bg-[#0b0c0e] text-[#f2f0ea]">
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#393126] py-5">
        <Link href={path(lang)} className="inline-flex min-h-11 items-center text-sm font-bold tracking-widest text-[#e3c17b]">BULLION / ACADEMY</Link>
        <Link href={path(other,twin)} hrefLang={other} className="inline-flex min-h-11 items-center rounded-xl border border-[#473b28] px-4 text-sm font-semibold text-[#e3c17b]">{lang==='es'?'English':'Español'}</Link>
      </header>
      <aside className="mt-5 rounded-lg border border-[#473b28] bg-[#161618] p-4 text-sm leading-relaxed text-[#dedbd4]">{t.note}</aside>
      {article ? <>
        <article className="mx-auto max-w-3xl py-8">
          <Link href={path(lang)} className="inline-flex min-h-11 items-center text-sm text-[#e3c17b]">{t.back}</Link>
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#e4bf72]">0{article.n} / {t.eyebrow}</p>
          <h1 className="my-4 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{article.title}</h1>
          <p className="text-lg leading-relaxed text-[#ccc6b9]">{article.description}</p>
          <div className="my-7 overflow-hidden rounded-2xl border border-[#393126]"><Art n={article.n}/></div>
          {article.sections.map(([heading,paragraph])=><section key={heading} className="mt-8"><h2 className="text-2xl font-semibold leading-snug">{heading}</h2><p className="mt-3 text-base leading-relaxed text-[#dedbd4] sm:text-lg">{paragraph}</p></section>)}
          <section className="mt-9 border-t border-[#3a352c] pt-5">
            <h2 className="text-xl font-semibold">{t.sources}</h2>
            <ul className="mt-3 space-y-2">{article.sources.map(([label,url])=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="break-words text-[#e3c17b] underline">{label}</a></li>)}</ul>
          </section>
        </article>
        <section className="my-10"><h2 className="mb-4 text-2xl font-semibold">{t.related}</h2><div className="grid gap-4 sm:grid-cols-2">{list.filter(a=>a.n!==article.n).slice(0,2).map(a=><Tile key={a.slug} a={a}/>)}</div></section>
      </> : <>
        <section className="my-7 rounded-3xl border border-[#554327] bg-gradient-to-br from-[#3d2b15] to-[#161618] p-6 sm:p-14">
          <p className="text-xs font-bold uppercase tracking-widest text-[#e4bf72]">{t.eyebrow}</p>
          <h1 className="my-4 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">{t.hero}</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-[#c5c3be]">{t.desc}</p>
        </section>
        <h2 className="mb-4 text-2xl font-semibold">{t.guides}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map(a=><Tile key={a.slug} a={a}/>)}</div>
      </>}
      <footer className="mt-12 border-t border-[#3a352c] py-6 text-sm text-[#aaa7a0]">BULLION Academy</footer>
    </div>
  </main>
}
