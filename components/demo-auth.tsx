'use client'

import { Hexagon, LogIn, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { NeonButton } from '@/components/neon-button'
import { USERNAME_MAX_LENGTH, sanitizeUsername } from '@/lib/storage'

interface DemoAuthProps {
  onEnter: (username: string) => void
}

export function DemoAuth({ onEnter }: DemoAuthProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = sanitizeUsername(username)
    if (!cleanName) {
      setError('Introduce un nombre de usuario válido.')
      return
    }
    if (password.length === 0) {
      setError('El campo de contraseña no puede estar vacío (solo visual).')
      return
    }
    setError(null)
    // La contraseña nunca se guarda ni se envía: se descarta aquí.
    setPassword('')
    onEnter(cleanName)
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10 pt-[max(2.5rem,env(safe-area-inset-top))]">
      <div className="glass-panel animate-enter w-full max-w-md p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-16 items-center justify-center rounded-xl border border-neon-cyan/40 bg-neon-cyan/10 shadow-[0_0_32px_-6px_var(--bullion-cyan)]">
            <Hexagon className="size-8 text-neon-cyan" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-4xl font-black tracking-[0.14em] text-neon-cyan text-glow">
            BULLION
          </h1>
          <p className="mt-1 text-xs uppercase tracking-[0.35em] text-dim">Digital Activity Lab</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
          <h2 className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-ink">
            {creating ? 'Crear perfil' : 'Acceso'}
          </h2>

          <div className="space-y-1.5">
            <label
              htmlFor="demo-user"
              className="text-[10px] uppercase tracking-widest text-dim"
            >
              Usuario
            </label>
            <input
              id="demo-user"
              name="demo-user"
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={USERNAME_MAX_LENGTH}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="operador_01"
              className="min-h-11 w-full rounded-md border border-neon-cyan/25 bg-black/40 px-3 text-sm text-ink placeholder:text-dim/50 focus:border-neon-cyan focus:shadow-[0_0_18px_-6px_var(--bullion-cyan)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="demo-pass"
              className="text-[10px] uppercase tracking-widest text-dim"
            >
              Contraseña
            </label>
            <input
              id="demo-pass"
              name="demo-pass"
              type="password"
              autoComplete="off"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-11 w-full rounded-md border border-neon-cyan/25 bg-black/40 px-3 text-sm text-ink placeholder:text-dim/50 focus:border-neon-cyan focus:shadow-[0_0_18px_-6px_var(--bullion-cyan)] focus:outline-none"
            />
          </div>

          {error ? (
            <p role="alert" className="text-xs font-semibold text-neon-red">
              {error}
            </p>
          ) : null}

          <NeonButton type="submit" tone="cyan" size="lg" className="w-full">
            {creating ? (
              <UserPlus className="size-4" aria-hidden="true" />
            ) : (
              <LogIn className="size-4" aria-hidden="true" />
            )}
            {creating ? 'Crear perfil y entrar' : 'Entrar'}
          </NeonButton>

          <button
            type="button"
            onClick={() => {
              setCreating((value) => !value)
              setError(null)
            }}
            className="min-h-11 w-full rounded-md text-xs uppercase tracking-widest text-dim transition-colors hover:text-neon-cyan"
          >
            {creating ? 'Ya tengo perfil' : 'Crear perfil'}
          </button>
        </form>

      </div>
    </main>
  )
}
