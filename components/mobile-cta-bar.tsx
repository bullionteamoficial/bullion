'use client'

import { CtaLink } from '@/components/cta-link'
import { WhatsAppButton } from '@/components/contact-buttons'
import { useLanguage } from '@/components/language-provider'

export function MobileCtaBar({ authenticated }: { authenticated: boolean }) {
  const { t } = useLanguage()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-md gap-3">
        <CtaLink href={authenticated ? "/dashboard" : "/register"} event="cta_create_account" location="mobile-bar" className="flex-1">
          {authenticated ? "Mi dashboard" : t.sticky.create}
        </CtaLink>
        <WhatsAppButton location="mobile-bar" label="WhatsApp" className="flex-1" />
      </div>
    </div>
  )
}
