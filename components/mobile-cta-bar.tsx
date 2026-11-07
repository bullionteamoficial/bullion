'use client'

import { CtaLink } from '@/components/cta-link'
import { WhatsAppButton } from '@/components/contact-buttons'
import { useLanguage } from '@/components/language-provider'

export function MobileCtaBar({ authenticated }: { authenticated: boolean }) {
  const { lang } = useLanguage()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-md gap-3">
        <CtaLink href={authenticated ? "/dashboard" : "/plans#configurator"} event={authenticated ? "cta_dashboard" : "cta_buy_license"} location="mobile-bar" className="min-w-0 flex-1 text-center">
          {authenticated ? (lang === 'es' ? 'Mi dashboard' : 'My dashboard') : (lang === 'es' ? 'Comprar licencia' : 'Buy a license') }
        </CtaLink>
        <WhatsAppButton location="mobile-bar" label="WhatsApp" className="flex-1" />
      </div>
    </div>
  )
}
