'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { TELEGRAM_URL } from '@/lib/content'

export function ComingSoon({ kind }: { kind: 'login' | 'register' }) {
  const { t } = useLanguage()
  const s = t.nav.soon
  const title = kind === 'login' ? s.loginTitle : s.registerTitle

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-20">
      <div className="card-premium w-full max-w-lg rounded-2xl p-8 text-center sm:p-10">
        <p className="eyebrow">{s.badge}</p>
        <h1 className="font-display mt-4 text-3xl font-semibold text-foreground text-balance">{title}</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
          >
            {s.contact}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <Link href="/" className="btn-ghost rounded-full px-6 py-3 text-sm font-medium">
            {s.back}
          </Link>
        </div>
      </div>
    </main>
  )
}
