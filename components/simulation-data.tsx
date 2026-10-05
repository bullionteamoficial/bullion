'use client'

import { Database, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { useState } from 'react'

import { NeonButton } from '@/components/neon-button'
import { generateSampleData, type SampleField } from '@/lib/simulation'

export function SimulationData() {
  const [sample, setSample] = useState<SampleField[] | null>(null)

  return (
    <section
      aria-labelledby="data-title"
      className="glass-panel animate-enter flex flex-col [--panel-accent:var(--bullion-purple)]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <h2
          id="data-title"
          className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-neon-purple"
        >
          <Database className="size-4" aria-hidden="true" />
          NODE STATUS
        </h2>
      </header>

      <div
        className="select-none space-y-2 p-4"
        onCopy={(event) => event.preventDefault()}
        onCut={(event) => event.preventDefault()}
        onContextMenu={(event) => event.preventDefault()}
      >
        {sample ? (
          <>
            <dl className="space-y-1.5">
              {sample.map((field) => (
                <div
                  key={field.label}
                  className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-1.5 text-xs"
                >
                  <dt className="text-dim">{field.label}</dt>
                  <dd className="truncate font-semibold tabular-nums text-ink">{field.value}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p
            className="py-3 text-center text-lg tracking-[0.25em] text-neon-purple/80"
            aria-label="Datos de nodo ocultos"
          >
            {'████ ████ ████ •••••••••'}
          </p>
        )}
      </div>

      <div className="mt-auto flex flex-wrap gap-2 border-t border-white/10 p-4">
        {sample ? (
          <>
            <NeonButton tone="ghost" size="sm" onClick={() => setSample(null)}>
              <EyeOff className="size-3.5" aria-hidden="true" />
              Ocultar
            </NeonButton>
            <NeonButton tone="ghost" size="sm" onClick={() => setSample(generateSampleData())}>
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Regenerar
            </NeonButton>
          </>
        ) : (
          <NeonButton
            tone="purple"
            size="sm"
            onClick={() => setSample(generateSampleData())}
          >
            <Eye className="size-3.5" aria-hidden="true" />
            Details
          </NeonButton>
        )}
      </div>
    </section>
  )
}
