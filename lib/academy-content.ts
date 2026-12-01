export type GuideId = '01' | '02' | '03' | '04' | '05' | '06' | '07'

type GuideTranslation = {
  slug: string
  title: string
  description: string
  sections: readonly (readonly [heading: string, text: string])[]
}

export type AcademyGuide = {
  id: GuideId
  related: readonly [GuideId, GuideId]
  sources: readonly string[]
  es: GuideTranslation
  en: GuideTranslation
}

const bitcoin = 'https://bitcoin.org/en/how-it-works'
const bitcoinMining = 'https://developer.bitcoin.org/devguide/mining.html'
const dogecoin = 'https://dogecoin.com/dogepedia/articles/what-is-a-miner/'

export const guides: readonly AcademyGuide[] = [
  {
    id: '01',
    related: ['02', '04'],
    sources: [bitcoin, bitcoinMining],
    es: {
      slug: 'mineria-criptomonedas',
      title: 'Minería de criptomonedas: qué es y cómo funciona',
      description: 'Aprende qué es la minería de criptomonedas, qué hacen los mineros y cómo se incorporan nuevos bloques a una blockchain.',
      sections: [
        ['¿Qué es la minería?', 'En una red de prueba de trabajo (Proof of Work), la minería es el proceso de competir para añadir un bloque válido. Los mineros usan equipos informáticos que realizan cálculos repetidos. No están extrayendo objetos físicos: están participando en un protocolo digital.'],
        ['Del envío al bloque', 'Una transacción se difunde a la red. Los mineros reúnen transacciones y prueban distintas entradas hasta encontrar un hash que cumpla el objetivo de dificultad. Otros nodos comprueban el bloque antes de aceptarlo. En Bitcoin, el bloque válido puede incluir una recompensa y comisiones.'],
        ['Minería individual y pools', 'Un pool agrupa la capacidad de varios participantes y distribuye recompensas según sus reglas. La producción de bloques es competitiva; no existe una cantidad fija de criptomonedas garantizada por tener un programa instalado.'],
      ],
    },
    en: {
      slug: 'crypto-mining',
      title: 'Cryptocurrency mining: what it is and how it works',
      description: 'Learn what cryptocurrency mining is, what miners do and how new blocks are added to a blockchain.',
      sections: [
        ['What is mining?', 'In a proof-of-work network, mining is the competition to add a valid block. Miners use computing equipment to perform repeated calculations. Rather than extracting physical objects, they participate in a digital protocol.'],
        ['From transaction to block', 'A transaction is broadcast to the network. Miners collect transactions and try different inputs until a hash meets the difficulty target. Other nodes verify the block before accepting it. In Bitcoin, a valid block can include a reward and transaction fees.'],
        ['Solo mining and pools', 'A pool combines participants’ computing power and distributes rewards according to its rules. Block production is competitive; installing software does not guarantee a fixed amount of cryptocurrency.'],
      ],
    },
  },
  {
    id: '02',
    related: ['01', '03'],
    sources: [bitcoin, bitcoinMining],
    es: {
      slug: 'como-funciona-bitcoin',
      title: '¿Cómo funciona Bitcoin? Guía para principiantes',
      description: 'Descubre cómo Bitcoin registra transacciones, utiliza firmas digitales y protege su historial mediante una red distribuida.',
      sections: [
        ['Una red sin administrador central', 'Bitcoin comenzó a operar en 2009. Su protocolo permite transferir valor sin depender de una única base de datos central. Los nodos verifican las reglas y conservan o consultan el historial según su función.'],
        ['¿Cómo se realiza una transacción?', 'La billetera construye una transacción y la autoriza mediante firmas digitales. La red verifica que los fondos puedan gastarse y que se respeten las reglas. Cuando la transacción se incluye en un bloque, obtiene su primera confirmación.'],
        ['Por qué importa la blockchain', 'Cada bloque referencia al anterior. Alterar el historial exige rehacer trabajo y competir con la cadena que sigue creciendo. Las confirmaciones adicionales reducen la probabilidad de una reorganización, aunque no constituyen una garantía absoluta.'],
      ],
    },
    en: {
      slug: 'how-bitcoin-works',
      title: 'How does Bitcoin work? A beginner’s guide',
      description: 'Discover how Bitcoin records transactions, uses digital signatures and protects its history through a distributed network.',
      sections: [
        ['A network without a central administrator', 'Bitcoin began operating in 2009. Its protocol allows value to be transferred without relying on a single central database. Nodes verify the rules and retain or consult the history depending on their role.'],
        ['How is a transaction made?', 'A wallet constructs a transaction and authorizes it with digital signatures. The network verifies that the funds can be spent and that the rules are followed. Once included in a block, the transaction receives its first confirmation.'],
        ['Why the blockchain matters', 'Each block references the previous one. Changing the history requires redoing work and competing with the growing chain. Additional confirmations reduce the chance of a reorganization, but are not an absolute guarantee.'],
      ],
    },
  },
  {
    id: '03',
    related: ['02', '04'],
    sources: [bitcoin, 'https://ethereum.org/roadmap/merge/', 'https://solana.com/news/proof-of-history', dogecoin, 'https://web.getmonero.org/resources/moneropedia/randomx.html'],
    es: {
      slug: 'redes-blockchain',
      title: 'Seis redes blockchain: BTC, ETH, LTC, DOGE, SOL y XMR',
      description: 'Compara seis redes blockchain y conoce sus diferencias en consenso, aplicaciones y características.',
      sections: [
        ['Bitcoin y Litecoin', 'Bitcoin (BTC) emplea prueba de trabajo con SHA-256. Litecoin (LTC) también usa prueba de trabajo, con Scrypt y un intervalo objetivo de bloque más corto.'],
        ['Dogecoin y Monero', 'Dogecoin (DOGE) usa Scrypt y admite minería combinada con Litecoin. Monero (XMR) emplea RandomX, diseñado para favorecer equipos de propósito general, y cuenta con mecanismos de privacidad en sus transacciones.'],
        ['Ethereum y Solana', 'Ethereum (ETH) utiliza prueba de participación desde septiembre de 2022; ya no se mina ETH en su red principal. Solana (SOL) combina participación con un mecanismo de orden temporal denominado Proof of History. Sus validadores no realizan minería de prueba de trabajo.'],
        ['Un ecosistema tecnológico diverso', 'Cada red blockchain cuenta con sus propias características, protocolos y aplicaciones. Conocer sus diferencias permite comprender mejor la diversidad y evolución del ecosistema de las criptomonedas.'],
      ],
    },
    en: {
      slug: 'blockchain-networks',
      title: 'Six blockchain networks: BTC, ETH, LTC, DOGE, SOL and XMR',
      description: 'Compare six blockchain networks and learn their differences in consensus, uses and features.',
      sections: [
        ['Bitcoin and Litecoin', 'Bitcoin (BTC) uses SHA-256 proof of work. Litecoin (LTC) also uses proof of work, with Scrypt and a shorter target block interval.'],
        ['Dogecoin and Monero', 'Dogecoin (DOGE) uses Scrypt and supports merged mining with Litecoin. Monero (XMR) uses RandomX, designed to favor general-purpose hardware, and provides transaction privacy mechanisms.'],
        ['Ethereum and Solana', 'Ethereum (ETH) has used proof of stake since September 2022; ETH is no longer mined on its mainnet. Solana (SOL) combines staking with a time-ordering mechanism called Proof of History. Its validators do not perform proof-of-work mining.'],
        ['A diverse technological ecosystem', 'Each blockchain network has its own features, protocols and applications. Understanding these differences helps explain the diversity and evolution of the cryptocurrency ecosystem.'],
      ],
    },
  },
  {
    id: '04',
    related: ['01', '05'],
    sources: [bitcoin, bitcoinMining, dogecoin],
    es: {
      slug: 'hashrate-potencia',
      title: 'Hashrate: qué es el poder de procesamiento',
      description: 'Entiende qué es un hash, cómo se mide el hashrate y qué representa la dificultad de minería.',
      sections: [
        ['Hash y hashrate', 'Un hash es el resultado de una función que transforma datos en una salida de longitud definida. El hashrate expresa cuántos intentos de hash se realizan por segundo. Por ejemplo, 1 TH/s equivale a un billón de hashes por segundo.'],
        ['Potencia y dificultad', 'En Bitcoin, la dificultad se ajusta periódicamente para mantener un ritmo objetivo de producción de bloques. A mayor capacidad de cálculo propia, aumenta la proporción de intentos que aporta un minero, pero también importa la capacidad total de la red.'],
        ['Cómo interpretar las métricas', 'El hashrate es una métrica fundamental para comprender la capacidad de procesamiento en las redes de prueba de trabajo. Se expresa en unidades como KH/s, MH/s, GH/s y TH/s, según la escala computacional y el algoritmo utilizado. Las cifras de algoritmos diferentes no son directamente comparables.'],
      ],
    },
    en: {
      slug: 'hashrate-computing-power',
      title: 'Hashrate: what computing power means',
      description: 'Understand hashes, hashrate units and what mining difficulty represents.',
      sections: [
        ['Hash and hashrate', 'A hash is the output of a function that transforms data into a fixed-length result. Hashrate measures hash attempts per second. For example, 1 TH/s equals one trillion hashes per second.'],
        ['Power and difficulty', 'In Bitcoin, difficulty adjusts periodically to maintain a target pace of block production. More computing capacity increases a miner’s share of attempts, but the network’s total capacity also matters.'],
        ['How to interpret metrics', 'Hashrate is a fundamental measure of computing capacity in proof-of-work networks. It is expressed in units such as KH/s, MH/s, GH/s and TH/s, depending on computing scale and the algorithm. Figures from different algorithms are not directly comparable.'],
      ],
    },
  },
  {
    id: '05',
    related: ['01', '04'],
    sources: [bitcoinMining, dogecoin],
    es: {
      slug: 'software-mineria-digital',
      title: 'Software de minería digital: tipos y funciones',
      description: 'Conoce las diferencias entre programas de minería, herramientas de monitoreo, pools y simuladores.',
      sections: [
        ['Programas y equipos', 'El software de minería coordina el trabajo de hardware compatible con un algoritmo. Puede conectarse a un pool, recibir tareas y devolver resultados. Un ASIC es un dispositivo especializado; algunas redes también admiten otros tipos de procesadores.'],
        ['Monitoreo y administración', 'Un panel puede mostrar temperatura, hasrate, conexiones y errores cuando recibe mediciones reales del equipo. Un panel de práctica o simulación permite explorar conceptos y controles mediante datos generados.'],
        ['Dashboard y experiencia de usuario', 'Los dashboards permiten organizar información, visualizar métricas y acceder a diferentes herramientas desde una interfaz centralizada. Su diseño facilita la navegación y la interpretación de los datos disponibles.'],
      ],
    },
    en: {
      slug: 'crypto-mining-software',
      title: 'Crypto mining software: types and functions',
      description: 'Learn the differences between mining programs, monitoring tools, pools and simulators.',
      sections: [
        ['Software and equipment', 'Mining software coordinates hardware compatible with an algorithm. It may connect to a pool, receive tasks and return results. An ASIC is a specialized device; some networks also support other types of processors.'],
        ['Monitoring and management', 'A dashboard may display temperature, hashrate, connections and errors when it receives real equipment measurements. A practice or simulation dashboard lets users explore concepts and controls using generated data.'],
        ['Dashboards and user experience', 'Dashboards organize information, visualize metrics and provide access to different tools through a central interface. Their design makes navigation and interpretation of the available data easier.'],
      ],
    },
  },
  {
    id: '06',
    related: ['07', '03'],
    sources: ['https://tether.to/en/supported-protocols/', 'https://docs.bnbchain.org/bnb-smart-chain/introduction/'],
    es: {
      slug: 'usdt-bep20',
      title: 'USDT y BEP20: conceptos esenciales',
      description: 'Aprende qué es USDT, qué significa BEP20 y cómo identificar la red correcta de una transferencia.',
      sections: [
        ['¿Qué es USDT?', 'USDT es un token que busca mantener un valor cercano al dólar estadounidense. Existen versiones en distintas redes. Su precio puede desviarse de ese objetivo y el token no es un depósito bancario.'],
        ['Qué significa BEP20', 'BEP20 es un estándar para tokens fungibles en BNB Smart Chain. La red permite transferir tokens y ejecutar aplicaciones mediante contratos inteligentes. Habitualmente, las comisiones de la red se pagan en BNB.'],
        ['Antes de enviar tokens', 'Comprueba que el remitente y el destinatario utilicen la misma red, que el token sea el correcto y que la dirección pertenezca al destinatario. Revisa la comisión y las condiciones del servicio. Una dirección de apariencia similar no garantiza compatibilidad; no envíes fondos si tienes dudas.'],
      ],
    },
    en: {
      slug: 'usdt-bep20',
      title: 'USDT and BEP20: essential concepts',
      description: 'Learn what USDT is, what BEP20 means and how to identify the correct transfer network.',
      sections: [
        ['What is USDT?', 'USDT is a token designed to stay close to the value of the US dollar. Versions exist across different networks. Its price may deviate from that target, and it is not a bank deposit.'],
        ['What BEP20 means', 'BEP20 is a standard for fungible tokens on BNB Smart Chain. The network supports token transfers and applications through smart contracts. Network fees are commonly paid in BNB.'],
        ['Before sending tokens', 'Check that sender and recipient use the same network, that the token is correct and that the address belongs to the recipient. Review fees and service terms. Similar-looking addresses do not guarantee compatibility; do not send funds if you are unsure.'],
      ],
    },
  },
  {
    id: '07',
    related: ['06', '02'],
    sources: [bitcoin, 'https://bitcoin.org/en/faq'],
    es: {
      slug: 'wallet-criptomonedas',
      title: 'Wallets de criptomonedas: cómo funcionan',
      description: 'Descubre qué son las wallets, las direcciones públicas, las claves privadas y las frases de recuperación.',
      sections: [
        ['Qué hace una wallet', 'Una billetera permite gestionar las credenciales necesarias para consultar activos y autorizar transacciones. Los activos se registran en la blockchain; la aplicación facilita la interacción con ella.'],
        ['Custodia y autocustodia', 'Una wallet de custodia delega la gestión de las claves a un proveedor. Una de autocustodia permite al titular controlarlas directamente. Las billeteras de hardware pueden mantener claves aisladas de un dispositivo conectado.'],
        ['Direcciones y seguridad', 'Una dirección de recepción puede compartirse para recibir activos. Una clave privada o frase de recuperación no debe compartirse: puede permitir que otra persona controle los fondos. Guarda copias seguras fuera de chats y correo, y comprueba siempre la red y el destinatario antes de firmar.'],
      ],
    },
    en: {
      slug: 'crypto-wallets',
      title: 'Crypto wallets: how they work',
      description: 'Discover wallets, public addresses, private keys and recovery phrases.',
      sections: [
        ['What a wallet does', 'A wallet manages the credentials needed to view assets and authorize transactions. Assets are recorded on a blockchain; the application makes interacting with that network easier.'],
        ['Custody and self-custody', 'A custodial wallet delegates key management to a provider. A self-custodial wallet lets the owner manage keys directly. Hardware wallets can isolate keys from an internet-connected device.'],
        ['Addresses and security', 'A receiving address can be shared to receive assets. Never share a private key or recovery phrase: it may let someone else control your funds. Keep secure backups outside chats and email, and verify the network and recipient before signing.'],
      ],
    },
  },
]
