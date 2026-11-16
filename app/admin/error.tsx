'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Only log an opaque digest; never expose database or user data to the browser.
    console.error('BULLION admin page error', error.digest ?? 'unknown')
  }, [error.digest])

  return (
    <section role="alert" className="mx-auto max-w-2xl rounded-2xl border border-amber-500/25 bg-amber-500/[0.05] p-6 sm:p-10">
      <AlertTriangle className="size-8 text-gold" aria-hidden="true" />
      <h1 className="font-display mt-5 text-2xl font-bold text-foreground">No pudimos cargar esta sección.</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Puede ser una interrupción temporal de conexión con el administrador. Tus datos y licencias no se modificaron al intentar abrir esta pantalla.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn-gold inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold">
          <RefreshCw className="size-4" /> Reintentar
        </button>
        <Link href="/admin" className="btn-ghost inline-flex min-h-11 items-center rounded-full px-5 text-sm">
          Volver al resumen
        </Link>
      </div>
    </section>
  )
}
