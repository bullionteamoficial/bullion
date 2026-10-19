import { OfficialText } from '@/components/official-badge'
import { ChevronDown } from 'lucide-react'

export function FaqList({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-surface/60">
      {items.map((item) => (
        <details key={item.q} className="group px-5 sm:px-6">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-display text-base font-semibold text-foreground [&::-webkit-details-marker]:hidden">
            <OfficialText focusable={false}>{item.q}</OfficialText>
            <ChevronDown
              className="size-5 shrink-0 text-gold transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="pb-5 pr-8 text-sm leading-relaxed text-muted-foreground"><OfficialText>{item.a}</OfficialText></p>
        </details>
      ))}
    </div>
  )
}
