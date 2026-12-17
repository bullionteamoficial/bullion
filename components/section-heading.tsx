import { OfficialText } from '@/components/official-badge'
import { Reveal } from '@/components/reveal'

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  as: Tag = 'h2',
  immediate = false,
}: {
  eyebrow: string
  title: string
  subtitle?: string
  align?: 'left' | 'center'
  as?: 'h1' | 'h2'
  /** Render visible immediately (no scroll-triggered reveal), e.g. above-the-fold page titles. */
  immediate?: boolean
}) {
  const centered = align === 'center'
  const body = (
    <>
      <p className={`eyebrow inline-flex items-center gap-3 ${centered ? 'justify-center' : ''}`}>
        <span aria-hidden="true" className="relative flex size-2 items-center justify-center">
          <span className="absolute inset-0 rotate-45 border border-gold/60 bg-gold/15" />
          <span className="size-0.5 rounded-full bg-gold-light" />
        </span>
        {eyebrow}
        <span aria-hidden="true" className={`h-px w-10 bg-gradient-to-r from-gold/70 to-gold/0 ${centered ? 'scale-x-[-1]' : ''}`} />
      </p>
      <Tag className="font-display mt-4 text-balance text-[2.05rem] font-extrabold leading-[1.06] tracking-[-0.038em] text-foreground sm:text-[2.55rem] lg:text-[2.9rem]">
        <OfficialText>{title}</OfficialText>
      </Tag>
      {subtitle ? (
        <p className={`mt-4 text-pretty text-base leading-relaxed text-muted-foreground sm:text-[1.0625rem] ${centered ? 'mx-auto max-w-2xl' : 'max-w-2xl'}`}>
          <OfficialText>{subtitle}</OfficialText>
        </p>
      ) : null}
    </>
  )
  const wrapperClass = `max-w-3xl ${centered ? 'mx-auto text-center' : ''}`
  if (immediate) return <div className={wrapperClass}>{body}</div>
  return <Reveal className={wrapperClass}>{body}</Reveal>
}

function VaultSeal() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[19rem]">
      <div className="absolute inset-[16%] rounded-full bg-[radial-gradient(circle,rgba(214,175,98,0.2),rgba(214,175,98,0.05)_46%,transparent_72%)] blur-xl" />
      <svg viewBox="0 0 360 360" className="relative size-full">
        <defs>
          <linearGradient id="seal-gold" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#f7e7b6" />
            <stop offset="0.5" stopColor="#d6af62" />
            <stop offset="1" stopColor="#8c6d2c" />
          </linearGradient>
          <radialGradient id="seal-core" cx="50%" cy="42%" r="60%">
            <stop stopColor="rgba(238,215,154,0.22)" />
            <stop offset="1" stopColor="rgba(214,175,98,0.02)" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="180" r="176" fill="none" stroke="rgb(214 175 98)" strokeOpacity="0.15" />
        <circle cx="180" cy="180" r="146" fill="none" stroke="url(#seal-gold)" strokeOpacity="0.42" strokeWidth="1" />
        <g className="vault-seal">
          <circle cx="180" cy="180" r="160" fill="none" stroke="rgb(214 175 98)" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="1.5 9" strokeLinecap="round" />
          {[0, 60, 120, 180, 240, 300].map((angle) => {
            const rad = (angle * Math.PI) / 180
             const x = Number((180 + Math.cos(rad) * 146).toFixed(4))
             const y = Number((180 + Math.sin(rad) * 146).toFixed(4))
            return <circle key={angle} cx={x} cy={y} r="3.2" fill="#0a0a0d" stroke="#d6af62" strokeWidth="1.2" />
          })}
        </g>
        <g className="vault-seal-reverse">
          <circle cx="180" cy="180" r="112" fill="none" stroke="rgb(214 175 98)" strokeOpacity="0.22" strokeWidth="1" />
          <rect x="124" y="124" width="112" height="112" rx="20" fill="none" stroke="rgb(214 175 98)" strokeOpacity="0.24" transform="rotate(45 180 180)" />
        </g>
        <circle cx="180" cy="180" r="82" fill="url(#seal-core)" stroke="rgb(214 175 98)" strokeOpacity="0.34" />
        <path d="M180 92 L190 170 L268 180 L190 190 L180 268 L170 190 L92 180 L170 170 Z" fill="url(#seal-gold)" fillOpacity="0.14" stroke="url(#seal-gold)" strokeOpacity="0.55" strokeWidth="0.8" />
        <text x="180" y="206" textAnchor="middle" className="font-display" fontSize="86" fontWeight="800" fill="url(#seal-gold)" fillOpacity="0.88">
          B
        </text>
      </svg>
      <span className="absolute left-1/2 top-[2%] -translate-x-1/2 font-mono text-[0.58rem] uppercase tracking-[0.26em] text-gold/55">BULLION</span>
      <span className="absolute bottom-[5%] left-1/2 -translate-x-1/2 font-mono text-[0.55rem] uppercase tracking-[0.26em] text-gold/45">VAULT · ACCESS</span>
    </div>
  )
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  chapter,
}: {
  eyebrow: string
  title: string
  subtitle: string
  chapter?: string
}) {
  return (
    <div className="hero-glow relative isolate overflow-hidden border-b border-white/[0.07] px-5 pb-14 pt-28 sm:px-8 sm:pb-20 sm:pt-36">
      <div aria-hidden="true" className="bg-grid-fade pointer-events-none absolute inset-0 -z-10 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-20 -z-10 size-[28rem] rounded-full bg-gold/[0.07] blur-[110px] sm:size-[38rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[4%] top-[8%] -z-10 hidden h-72 w-px bg-gradient-to-b from-transparent via-gold/25 to-transparent lg:block"
      />
      {chapter ? (
        <span
          aria-hidden="true"
          className="watermark-word pointer-events-none absolute -bottom-8 right-2 -z-10 hidden text-[12rem] sm:block lg:right-10 lg:text-[15rem]"
        >
          {chapter}
        </span>
      ) : null}

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div>
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} as="h1" immediate />
          {chapter ? (
            <div className="mt-8 flex items-center gap-3">
              <span className="meta-chip">
                <span className="size-1 rounded-full bg-gold shadow-[0_0_8px_2px_rgba(214,175,98,0.5)]" />
                {`CH. ${chapter} / 05`}
              </span>
              <span aria-hidden="true" className="hairline-x w-24 sm:w-40" />
            </div>
          ) : null}
        </div>
        <div className="relative hidden lg:block">
          <VaultSeal />
          {chapter ? (
            <span className="num-ghost -left-6 top-1/2 hidden -translate-y-1/2 text-[7rem] xl:block">{chapter}</span>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export function Container({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>
}
