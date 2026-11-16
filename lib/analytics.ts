import { track } from '@vercel/analytics'
import { captureBullionEvent } from '@/lib/posthog-lite'

export type CtaEvent =
  | 'cta_create_account'
  | 'cta_login'
  | 'cta_telegram_channel'
  | 'cta_telegram'
  | 'cta_whatsapp'
  | 'cta_configurator_whatsapp'
  | 'cta_how_it_works'
  | 'cta_plans'
  | 'cta_before_start'
  | 'cta_help'
  | 'cta_configurator_register'
  | 'cta_configurator_telegram'
  | 'cta_license_telegram'
  | 'cta_welcome_offer'
  | 'cta_buy_license'
  | 'cta_dashboard'

export function trackCta(event: CtaEvent, location: string) {
  try {
    track(event, { location })
    captureBullionEvent(event, { location })
  } catch {
    // Analytics must never block navigation.
  }
}

export function trackEvent(name: string, properties: Record<string, string | number | boolean>) {
  try {
    track(name, properties)
    captureBullionEvent(name, properties)
  } catch {
    // Analytics must never block the flow.
  }
}
