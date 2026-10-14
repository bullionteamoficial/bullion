'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ITEMS = [
  { href: '/admin', label: 'Resumen', exact: true },
  { href: '/admin/clients', label: 'Clientes', exact: false },
  { href: '/admin/requests', label: 'Solicitudes', exact: false },
  { href: '/admin/expirations', label: 'Vencimientos', exact: false },
]

export function AdminNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Secciones del panel" className="-mx-1 flex gap-1 overflow-x-auto px-1">
      {ITEMS.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              active ? 'bg-gold/15 text-gold' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
