import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AdminMfaSettings } from '@/components/admin/admin-mfa-settings'

export const metadata = {
  title: 'Seguridad de administrador | BULLION',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default async function AdminSecurityPage() {
  const supabase = await createClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) redirect('/login?next=/security/admin-mfa')

  // Never allow a normal registered account to view admin security controls.
  const { data: admin, error } = await supabase.rpc('is_admin')
  if (error || admin !== true) notFound()

  return (
    <main className="min-h-screen bg-[#08090b] px-4 py-10 text-foreground sm:py-16">
      <div className="mx-auto max-w-xl">
        <p className="eyebrow">BULLION · Acceso administrativo</p>
        <h1 className="mt-3 font-display text-3xl font-bold">Seguridad de tu cuenta</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Protegé el centro de control con un código temporal de una aplicación autenticadora.
          Una vez activado, el segundo factor será obligatorio para entrar al administrador.
        </p>
        <AdminMfaSettings />
      </div>
    </main>
  )
}
