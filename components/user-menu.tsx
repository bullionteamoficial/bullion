'use client'

import Link from 'next/link'
import { LogOut, Settings, ShieldCheck, User } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

interface UserMenuProps {
  username: string
  isAdmin: boolean
  onOpenSettings: () => void
  onLogout: () => void
  className?: string
}

const ITEM_CLASS =
  'flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-xs font-semibold tracking-wide transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06]'

export function UserMenu({ username, isAdmin, onOpenSettings, onLogout, className }: UserMenuProps) {
  const { lang } = useLanguage()
  const copy = lang === 'es'
    ? { menu: 'Menú de usuario', signedIn: 'Sesión iniciada', settings: 'Configuración', admin: 'Panel Administrador', logout: 'Salir' }
    : { menu: 'User menu', signedIn: 'Signed in', settings: 'Settings', admin: 'Admin Panel', logout: 'Log out' }
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return

    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function run(action: () => void) {
    setOpen(false)
    action()
  }

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={copy.menu}
        className={cn(
          'flex size-11 items-center justify-center rounded-md border transition-colors',
          open
            ? 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan'
            : 'border-white/10 bg-white/[0.03] text-neon-cyan hover:border-white/25',
        )}
      >
        <User className="size-4" aria-hidden="true" />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={copy.menu}
          className="animate-fade absolute right-0 top-[calc(100%+0.5rem)] z-50 w-64 max-w-[calc(100vw-1.5rem)] rounded-lg border border-white/15 bg-[#0b0d11] p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.9)]"
        >
          <div className="border-b border-white/10 px-3 pb-2.5 pt-2">
            <p className="text-[9px] uppercase tracking-[0.2em] text-dim">{copy.signedIn}</p>
            <p className="mt-0.5 truncate text-xs font-semibold text-ink">{username}</p>
          </div>

          <div className="pt-1.5">
            <button type="button" role="menuitem" className={cn(ITEM_CLASS, 'text-ink')} onClick={() => run(onOpenSettings)}>
              <Settings className="size-4 text-dim" aria-hidden="true" />
              {copy.settings}
            </button>
            {isAdmin ? (
              <Link
                href="/admin"
                role="menuitem"
                className={cn(ITEM_CLASS, 'text-ink hover:text-gold')}
                onClick={() => setOpen(false)}
              >
                <ShieldCheck className="size-4 text-gold" aria-hidden="true" />
                {copy.admin}
              </Link>
            ) : null}
            <button type="button" role="menuitem" className={cn(ITEM_CLASS, 'text-neon-red')} onClick={() => run(onLogout)}>
              <LogOut className="size-4" aria-hidden="true" />
              {copy.logout}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
