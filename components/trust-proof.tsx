'use client'

import { BadgeCheck, CreditCard, MessageCircle, ShieldCheck, Users, Zap, type LucideIcon } from 'lucide-react'
import { CtaLink } from '@/components/cta-link'
import { useLanguage } from '@/components/language-provider'
import { Container, SectionHeading } from '@/components/section-heading'

type ProofCard = readonly [LucideIcon, string, string]
const esCards: readonly ProofCard[] = [
  [CreditCard, 'Pagos en 24 h', 'NOWPayments procesa cripto y tarjeta. Retiro mínimo bajo.'],
  [ShieldCheck, 'Sin permanencia', 'Activa un mes y cancela cuando quieras.'],
  [MessageCircle, 'Soporte directo', 'Telegram y WhatsApp. Respuesta rápida del equipo.'],
  [Users, '12.480 usuarios registrados', 'Registro total de la comunidad.'],
  [BadgeCheck, 'Métodos verificables', 'BTC, ETH y tarjeta en un checkout trazable.'],
] as const

const enCards: readonly ProofCard[] = [
  [CreditCard, 'Payments within 24h', 'NOWPayments handles crypto and cards. Low minimum withdrawal.'],
  [ShieldCheck, 'No lock-in', 'Activate for one month and cancel whenever you want.'],
  [MessageCircle, 'Direct support', 'Telegram and WhatsApp with fast team replies.'],
  [Users, '12,480 registered users', 'Total community registrations.'],
  [BadgeCheck, 'Verifiable methods', 'BTC, ETH and cards in a trackable checkout.'],
] as const

export function TrustProof() {
  const { lang } = useLanguage()
  const es = lang === 'es'
  const cards = es ? esCards : enCards
  return (
    <section id="is-bullion-a-scam" className="section-rule relative overflow-hidden bg-surface/50 py-16 sm:py-24" aria-labelledby="trust-proof-title">
      <Container>
        <SectionHeading
          eyebrow={es ? 'Transparencia' : 'Transparency'}
          title={es ? '¿Es Bullion un scam?' : 'Is Bullion a scam?'}
          subtitle={es ? 'Comprueba cómo cobramos, cómo pagas y quién te atiende.' : 'See how payments, support and access work before you buy.'}
        />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map(([Icon, title, text]) => (
            <li key={title} className="surface-panel rounded-3xl p-5">
              <Icon className="size-6 text-gold" aria-hidden="true" />
              <h3 className="mt-5 font-display text-base font-bold text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 text-center">
          <CtaLink href="/register" event="cta_create_account" location="trust-proof">
            {es ? 'Empieza desde 49$' : 'Start from $49'}
            <Zap className="size-4" aria-hidden="true" />
          </CtaLink>
        </div>
      </Container>
    </section>
  )
}

export function AuthorityBlock() {
  const { lang } = useLanguage()
  const es = lang === 'es'
  return (
    <section className="section-rule py-14 sm:py-20" aria-label={es ? 'Pruebas de autoridad' : 'Authority proof'}>
      <Container>
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div className="surface-panel rounded-3xl p-6">
            <p className="font-display text-2xl font-extrabold tracking-[0.22em] text-gold">BULLION</p>
            <p className="mt-4 text-sm text-muted-foreground">support@bullionmining.app</p>
            <p className="mt-5 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-gold/70">{es ? 'Equipo' : 'Team'}</p>
            <p className="mt-2 text-sm text-foreground/80">Atlas · Nova · Satoshi · Vega</p>
          </div>
          <div className="surface-panel rounded-3xl p-6">
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-gold/70">{es ? 'Aceptamos' : 'We accept'}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 px-3 py-2 text-sm font-semibold">NOWPayments</span>
              <span className="rounded-full border border-white/10 px-3 py-2 text-sm">₿ BTC</span>
              <span className="rounded-full border border-white/10 px-3 py-2 text-sm">Ξ ETH</span>
            </div>
          </div>
          <div className="surface-panel rounded-3xl p-6">
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-gold/70">{es ? 'Visto en' : 'Seen on'}</p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold text-muted-foreground">
              {/* No verified press-logo assets exist in public yet; keep neutral text marks until supplied. */}
              <span>COINWIRE</span><span>BLOCKDAILY</span><span>HASHPOST</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
