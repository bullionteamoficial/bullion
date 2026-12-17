import { OfficialText } from '@/components/official-badge'
import { ChevronDown } from 'lucide-react'

export function FaqList({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div className="faq-list overflow-hidden rounded-3xl border border-white/[0.08] bg-[linear-gradient(180deg,rgba(255,255,255,0.032),rgba(255,255,255,0.012))] shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_30px_70px_-50px_rgba(0,0,0,0.9)]">
      {items.map((item, i) => (
        <details
          key={item.q}
          className="faq-item group border-b border-white/[0.065] px-4 transition-colors last:border-b-0 sm:px-6"
        >
          <summary className="flex min-h-15 cursor-pointer list-none items-center gap-3 py-4 text-left sm:gap-4 [&::-webkit-details-marker]:hidden">
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.025] font-mono text-[0.6rem] tracking-[0.08em] text-gold/60 transition-colors group-open:border-gold/40 group-open:bg-gold/10 group-open:text-gold"
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="flex-1 font-display text-[0.98rem] font-semibold text-foreground transition-colors group-hover:text-gold-light sm:text-[1.03rem]">
              <OfficialText focusable={false}>{item.q}</OfficialText>
            </span>
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-gold transition-[border-color,background-color,transform] duration-200 group-hover:border-gold/35 group-open:rotate-180 group-open:border-gold/45 group-open:bg-gold/10">
              <ChevronDown className="size-4" aria-hidden="true" />
            </span>
          </summary>
          <div className="pb-5 pl-11 pr-2 text-sm leading-relaxed text-muted-foreground sm:pb-6 sm:pl-12 sm:pr-10">
            <p className="border-l border-gold/25 pl-3.5">
              <OfficialText>{item.a}</OfficialText>
            </p>
          </div>
        </details>
      ))}
    </div>
  )
}
