'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ITEMS = [
  { href: '/admin', label: 'Resumen', exact: true },
  { href: '/admin/clients', label: 'Clientes', exact: false },
  { href: '/admin/requests', label: 'Solicitudes', exact: false },
  { href: '/admin/oportunidades', label: 'Oportunidades', exact: false },
  { href: '/admin/expirations', label: 'Vencimientos', exact: false },
]

export function AdminNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Secciones del panel" className="-mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto overscroll-x-contain px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:w-auto sm:px-0">
      {ITEMS.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              active
                ? 'border-gold/30 bg-gold/10 text-gold'
                : 'border-transparent text-muted-foreground hover:bg-white/[0.04] hover:text-foreground'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
