import { ArrowRight, Pickaxe, UserRoundPlus } from 'lucide-react'
import { AcademyLocaleLink } from './academy-interactions'
import { academyCopy } from '@/lib/academy'
import type { GuideId } from '@/lib/academy-content'
import type { Lang } from '@/lib/content'

const articleTitles = {
  '01': { es: 'Da tu primer paso en la minería digital', en: 'Take your first step in digital mining' },
  '02': { es: 'Explora Bitcoin con BULLION', en: 'Explore Bitcoin with BULLION' },
  '03': { es: 'Elige tu red para empezar', en: 'Choose your first network' },
  '04': { es: 'Elige la potencia que necesitas', en: 'Choose the computing power you need' },
  '05': { es: 'Empieza con el software de BULLION', en: 'Get started with BULLION software' },
  '06': { es: 'Elige y activa tu licencia', en: 'Choose and activate your license' },
  '07': { es: 'De tu wallet a tu licencia BULLION', en: 'From your wallet to your BULLION license' },
} satisfies Record<GuideId, Record<Lang, string>>

const actionClass = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-5 py-2.5 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold motion-reduce:transition-none motion-reduce:hover:transform-none'

export function AcademyLicenseCta({ locale, guideId }: { locale: Lang; guideId?: GuideId }) {
  const copy = academyCopy[locale]
  const title = guideId ? articleTitles[guideId][locale] : copy.licenseTitle
  const location = `academy-${locale}-${guideId ?? 'catalog'}`

  return (
    <aside
      aria-labelledby="academy-license-title"
      data-spotlight
      className="beam-rim relative isolate flex h-full flex-col justify-center overflow-hidden rounded-3xl bg-[linear-gradient(155deg,rgba(30,26,18,0.97),rgba(10,10,13,0.99)_60%)] p-[1px] shadow-[0_40px_100px_-54px_rgba(214,175,98,0.5)]"
    >
      <div className="relative flex h-full flex-col justify-center overflow-hidden rounded-[calc(1.5rem-1px)] px-5 py-7 sm:p-8 lg:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--color-gold)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-gold)_1px,transparent_1px)] bg-size-[28px_28px] opacity-[0.07] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_68%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 -z-10 size-56 rounded-full border border-gold/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 -z-10 size-36 rounded-full border border-dashed border-gold/15 [animation:pub-orbit-spin_60s_linear_infinite]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-4 -z-10 size-44 rounded-full bg-gold/10 blur-3xl" />
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-gold/30 bg-background/55 text-gold-light shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]">
            <Pickaxe aria-hidden="true" className="size-[1.15rem]" strokeWidth={1.65} />
          </span>
          <p className="font-mono text-[0.65rem] font-medium tracking-[0.15em] text-gold-light uppercase">{copy.licenseLabel}</p>
        </div>
        <h2 id="academy-license-title" className="mt-5 max-w-[26ch] font-display text-[clamp(1.65rem,3.4vw,2.5rem)] leading-[1.1] font-extrabold tracking-[-0.035em] text-pretty">{title}</h2>
        <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-foreground/80 sm:text-base">{copy.licenseDescription}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <AcademyLocaleLink locale={locale} href="/plans#configurator" prefetch={false} tracking={{ event: 'cta_buy_license', location }} className={`btn-gold ${actionClass}`}>
            {copy.licenseBuy}<ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </AcademyLocaleLink>
          <AcademyLocaleLink locale={locale} href="/register" prefetch={false} tracking={{ event: 'cta_create_account', location }} className={`btn-ghost text-foreground ${actionClass}`}>
            <UserRoundPlus aria-hidden="true" className="size-4 shrink-0 text-gold-light" />{copy.licenseRegister}
          </AcademyLocaleLink>
        </div>
      </div>
    </aside>
  )
}
