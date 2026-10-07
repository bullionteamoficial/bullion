import Link from 'next/link'

export function LicenseRequired() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-20">
      <section className="card-premium w-full max-w-lg rounded-2xl p-8 text-center sm:p-10" aria-labelledby="license-title">
        <p className="eyebrow">BULLION ACCESS</p>
        <h1 id="license-title" className="font-display mt-4 text-3xl font-semibold text-foreground text-balance">
          Active license required
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Your account is authenticated, but it does not have an active BULLION license yet.
        </p>
        <Link href="/" className="btn-gold mt-8 inline-flex rounded-full px-6 py-3 text-sm font-semibold">
          Return home
        </Link>
      </section>
    </main>
  )
}
