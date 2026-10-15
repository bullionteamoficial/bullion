import Link from 'next/link'
import { DatabaseZap } from 'lucide-react'
import { BullionWordmark } from '@/components/navbar'

export const metadata = {
  title: 'BULLION · Entorno en preparación',
  robots: { index: false, follow: false },
}

export default function EnvironmentPendingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-5 py-16 text-center">
      <BullionWordmark />
      <div className="flex max-w-md flex-col items-center gap-4">
        <span className="flex size-12 items-center justify-center rounded-full border border-line bg-card">
          <DatabaseZap aria-hidden="true" className="size-6 text-gold" />
        </span>
        <h1 className="text-balance text-2xl font-semibold text-foreground">Este entorno se está preparando</h1>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          La base de datos de este entorno todavía no tiene aplicada la última versión. Cuando termine la preparación,
          el panel y el Dashboard estarán disponibles sin que tengas que hacer nada.
        </p>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-md border border-line px-4 text-sm text-foreground transition-colors hover:border-gold hover:text-gold"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  )
}
