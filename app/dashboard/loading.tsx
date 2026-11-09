/**
 * Server-rendered transition skeleton; no individual or licensed values are
 * inferred or cached. This appears while the authorized dashboard loads.
 */
export default function Loading() {
  return (
    <main aria-label="Cargando BULLION" aria-busy="true"
      className="dashboard-theme min-h-screen bg-background px-4 pb-28 pt-6 text-foreground sm:px-8">
      <div className="mx-auto max-w-[1500px] motion-safe:animate-pulse">
        <div className="flex items-center justify-between gap-4">
          <div className="h-9 w-44 rounded-lg bg-white/[0.08]" />
          <div className="h-9 w-24 rounded-lg bg-white/[0.06]" />
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="min-h-[280px] rounded-2xl border border-gold/15 bg-white/[0.03] sm:min-h-[370px]" />
          <div className="grid gap-4">
            <div className="min-h-[120px] rounded-2xl border border-gold/15 bg-white/[0.03]" />
            <div className="min-h-[140px] rounded-2xl border border-white/10 bg-white/[0.03]" />
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-24 rounded-xl border border-white/10 bg-white/[0.03]" />
          ))}
        </div>
        <p className="mt-5 text-center text-xs tracking-widest text-muted-foreground" role="status">
          Preparando tu dashboard de BULLION…
        </p>
      </div>
    </main>
  )
}
