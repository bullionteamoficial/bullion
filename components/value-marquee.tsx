'use client'

import { useLanguage } from '@/components/language-provider'

const copy = {
  es: [
    '6 Redes compatibles',
    'NOWPayments · BTC ETH USDT',
    'Power x1 incluido',
    'Un solo Dashboard',
    'Soporte directo BullionTeam',
    'Licencias mensuales',
    'BULLION Academy',
    'Oferta Welcome desde USD 49',
  ],
  en: [
    '6 supported Networks',
    'NOWPayments · BTC ETH USDT',
    'Power x1 included',
    'One Dashboard',
    'Direct BullionTeam support',
    'Monthly licenses',
    'BULLION Academy',
    'Welcome offer from $49',
  ],
} as const

/**
 * Decorative kinetic ribbon between the hero and the configurator.
 * The same facts are available in accessible copy elsewhere on the page.
 */
export function ValueMarquee() {
  const { lang } = useLanguage()
  const phrases = copy[lang]
  return (
    <div className="marquee-band section-rule" aria-hidden="true">
      <div className="marquee">
        <div className="marquee-track">
          {[0, 1].map((group) => (
            <div key={group} className="marquee-group">
              {phrases.map((phrase) => (
                <span key={`${group}-${phrase}`} className="marquee-item">
                  <span className="marquee-gem" />
                  {phrase}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
