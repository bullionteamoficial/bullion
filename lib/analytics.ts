import { track } from '@vercel/analytics'

export type CtaEvent =
  | 'cta_create_account'
  | 'cta_login'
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

export function trackCta(event: CtaEvent, location: string) {
  try {
    track(event, { location })
  } catch {
    // Analytics must never block navigation.
  }
}
