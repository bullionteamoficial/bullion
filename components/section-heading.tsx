import { OfficialText } from '@/components/official-badge'
import { Reveal } from '@/components/reveal'

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  as: Tag = 'h2',
}: {
  eyebrow: string
  title: string
  subtitle?: string
  align?: 'left' | 'center'
  as?: 'h1' | 'h2'
}) {
  const centered = align === 'center'
  return (
    <Reveal className={`max-w-2xl ${centered ? 'mx-auto text-center' : ''}`}>
      <p className="eyebrow">{eyebrow}</p>
      <Tag className="font-display mt-4 text-3xl font-bold leading-tight tracking-tight text-foreground text-balance sm:text-4xl">
        <OfficialText>{title}</OfficialText>
      </Tag>
      {subtitle && <p className="mt-4 text-base leading-relaxed text-muted-foreground text-pretty"><OfficialText>{subtitle}</OfficialText></p>}
    </Reveal>
  )
}

export function PageHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div className="hero-glow border-b border-white/[0.06] px-5 pb-14 pt-32 sm:px-8 sm:pt-36">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} as="h1" />
      </div>
    </div>
  )
}

export function Container({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>
}
