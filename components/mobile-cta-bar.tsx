'use client'

import { Send } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { TELEGRAM_URL } from '@/lib/content'

export function MobileCtaBar() {
  const { t } = useLanguage()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-md gap-3">
        <CtaLink href="/register" event="cta_create_account" location="mobile-bar" className="flex-1">
          {t.sticky.create}
        </CtaLink>
        <CtaLink href={TELEGRAM_URL} external event="cta_telegram" location="mobile-bar" variant="ghost" className="flex-1">
          <Send className="size-4" aria-hidden="true" />
          {t.sticky.talk}
        </CtaLink>
      </div>
    </div>
  )
}
