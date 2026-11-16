'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ITEMS = [
  { href: '/admin', label: 'Resumen', exact: true },
  { href: '/admin/clients', label: 'Clientes', exact: false },
  { href: '/admin/requests', label: 'Solicitudes', exact: false },
  { href: '/admin/billeteras', label: 'Billeteras', exact: false },
  { href: '/admin/oportunidades', label: 'Oportunidades', exact: false },
  { href: '/admin/embudo', label: 'Embudo', exact: false },
  { href: '/security/admin-mfa', label: 'Seguridad', exact: false },
  { href: '/admin/expirations', label: 'Vencimientos', exact: false },
]

export function AdminNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Secciones del panel" className="grid w-full grid-cols-2 gap-2 min-[390px]:grid-cols-3 md:flex md:flex-wrap md:items-center md:justify-start md:gap-1 lg:w-auto">
      {ITEMS.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-10 min-w-0 items-center justify-center rounded-xl border px-2 py-2 text-center text-xs font-medium transition-colors md:rounded-full md:px-4 md:text-sm ${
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
