'use client'

import { CheckCircle2, Clock3, Copy, Loader2, ShieldCheck, Wallet } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { useLanguage } from '@/components/language-provider'
import { Modal } from '@/components/modal'
import { NeonButton } from '@/components/neon-button'
import { OfficialText } from '@/components/official-badge'
import type { LockedItem } from '@/lib/dashboard-permissions'
import { quoteUpgrade } from '@/lib/crypto/upgrade'
import { NowPaymentsCheckout } from '@/components/nowpayments-checkout'

interface UpgradeRequestModalProps {
  item: LockedItem | null
  owned: { networks: string[]; powers: number[] }
  bep20Available: boolean
  onClose: () => void
}

type UpgradeOrder = {
  id: string
  networks: string[]
  powers: number[]
  amount: number | string
  basePrice: number | string | null
  renewal: number | string
  status: string
  address: string | null
  txHash: string | null
  expiresAt: string
  method: 'usdt-bep20'
  createdAt?: string
}

export const REQUEST_NOTICES: Record<string, { tone: 'ok' | 'error'; text: string }> = {
  sent: { tone: 'ok', text: 'Solicitud enviada correctamente.' },
  pending: { tone: 'error', text: 'Ya existe una operación en curso.' },
  limit: { tone: 'error', text: 'Has realizado demasiados intentos hoy. Inténtalo más tarde.' },
  invalid: { tone: 'error', text: 'No se pudo procesar la operación.' },
  unknown: { tone: 'error', text: 'No se pudo completar la operación. Inténtalo de nuevo.' },
}

export const REQUEST_NOTICES_EN: Record<string, { tone: 'ok' | 'error'; text: string }> = {
  sent: { tone: 'ok', text: 'Operation submitted successfully.' },
  pending: { tone: 'error', text: 'There is already an operation in progress.' },
  limit: { tone: 'error', text: 'Too many attempts today. Try again later.' },
  invalid: { tone: 'error', text: 'The operation could not be processed.' },
  unknown: { tone: 'error', text: 'The operation could not be completed. Try again.' },
}

function itemCopy(item: LockedItem | null, lang: 'es' | 'en') {
  if (!item) return { title: lang === 'es' ? 'Comprar ampliación' : 'Purchase upgrade', label: '' }
  if (item.kind === 'network') {
    return {
      title: lang === 'es' ? `Comprar red ${item.id}` : `Purchase ${item.id} network`,
      label: lang === 'es' ? `Red ${item.id}` : `${item.id} network`,
    }
  }
  return {
    title: lang === 'es' ? `Comprar potencia x${item.id}` : `Purchase power x${item.id}`,
    label: lang === 'es' ? `Potencia x${item.id}` : `Power x${item.id}`,
  }
}

export function UpgradeRequestModal({
  item,
  owned,
  bep20Available,
  onClose,
}: UpgradeRequestModalProps) {
  const { lang } = useLanguage()
  const router = useRouter()
  const [order, setOrder] = useState<UpgradeOrder | null>(null)
  const [providerOrderOpen,setProviderOrderOpen]=useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState<'amount' | 'address' | null>(null)
  const quote = useMemo(
    () => item ? quoteUpgrade(owned.networks, owned.powers, item) : null,
    [item, owned.networks, owned.powers],
  )
  const text = itemCopy(item, lang)
  const available = bep20Available
  const expired = Boolean(order && (order.status === 'expired' || Date.parse(order.expiresAt) < Date.now()))
  const activated = order?.status === 'activated'

  const refresh = useCallback(async () => {
    if (!item || !bep20Available) return
    try {
      const response = await fetch('/api/checkout?purpose=upgrade', { cache: 'no-store' })
      const payload = response.ok ? await response.json() : { order: null }
      const candidate = payload.order as UpgradeOrder | null
      const sameSelection = candidate && quote?.available &&
        candidate.networks.join() === quote.networks.join() &&
        candidate.powers.join() === quote.powers.join()
      setOrder(sameSelection ? candidate : null)
    } catch {
      // Keep the current payment instructions visible during temporary network interruptions.
    }
  }, [bep20Available, item, quote])

  useEffect(() => {
    if (!item) return
    void refresh()
    const timer = window.setInterval(() => void refresh(), 15_000)
    return () => window.clearInterval(timer)
  }, [item, refresh])

  useEffect(() => {
    if (!activated) return
    router.refresh()
  }, [activated, router])

  const refreshAfterProvider=useCallback(()=>router.refresh(),[router])

  async function createOrder() {
    if (!item || !quote?.available || busy || !available || providerOrderOpen) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ upgrade: item }),
      })
      if (!response.ok) {
        const payload = await response.json().catch(() => ({ error: 'checkout_unavailable' })) as { error?: string }
        throw new Error(payload.error)
      }
      await refresh()
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : ''
      setError(code === 'upgrade_price_requires_assistance'
        ? (lang === 'es' ? 'Esta ampliación todavía requiere una cotización personalizada.' : 'This upgrade still requires a custom quote.')
        : (lang === 'es' ? 'No pudimos abrir el pago. Inténtalo de nuevo o contacta a soporte.' : 'Unable to open payment. Try again or contact support.'))
    } finally {
      setBusy(false)
    }
  }

  async function copy(value: string, kind: 'amount' | 'address') {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(kind)
    } catch {
      setCopied(null)
    }
  }

  return (
    <Modal
      open={item !== null}
      onClose={onClose}
      title={text.title}
      description={
        <OfficialText focusable={false}>
          {lang === 'es'
            ? 'Compra la ampliación con USDT. La licencia actual se mantiene y solo se añade el producto pagado después de la confirmación en blockchain.'
            : 'Purchase this upgrade with USDT. Your current license remains unchanged and only the paid product is added after blockchain confirmation.'}
        </OfficialText>
      }
      accent="cyan"
      footer={
        activated ? (
          <NeonButton tone="green" onClick={onClose}>
            <CheckCircle2 aria-hidden="true" />
            {lang === 'es' ? 'Continuar' : 'Continue'}
          </NeonButton>
        ) : (
          <>
            <NeonButton tone="ghost" onClick={onClose}>
              {lang === 'es' ? 'Cerrar' : 'Close'}
            </NeonButton>
            {!order || expired ? (
              <NeonButton tone="cyan" onClick={createOrder} disabled={!quote?.available || busy || !available || providerOrderOpen}>
                {busy ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Wallet aria-hidden="true" />}
                {busy ? (lang === 'es' ? 'Generando…' : 'Creating…') : (lang === 'es' ? 'Generar orden' : 'Create order')}
              </NeonButton>
            ) : null}
          </>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <section className="rounded-xl border border-white/10 bg-black/25 p-4" aria-label={lang === 'es' ? 'Resumen de compra' : 'Purchase summary'}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-dim">{lang === 'es' ? 'Producto' : 'Product'}</p>
              <p className="mt-1 text-sm font-semibold text-ink">{text.label}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.18em] text-dim">{lang === 'es' ? 'Precio' : 'Price'}</p>
              <p className="mt-1 font-display text-xl font-bold text-gold">{quote?.available ? `USD ${quote.price}` : '—'}</p>
            </div>
          </div>
          {quote?.available ? (
            <p className="mt-3 border-t border-white/10 pt-3 text-xs leading-relaxed text-dim">
              {lang === 'es' ? `Nueva renovación mensual total: USD ${quote.renewal}.` : `New total monthly renewal: USD ${quote.renewal}.`}
            </p>
          ) : (
            <p className="mt-3 border-t border-white/10 pt-3 text-xs leading-relaxed text-amber-200">
              {lang === 'es' ? 'Esta combinación no tiene un precio público y no puede activarse automáticamente.' : 'This combination has no public price and cannot be activated automatically.'}
            </p>
          )}
        </section>

        <section className="rounded-xl border border-gold/25 bg-gold/[0.04] p-4" aria-label={lang === 'es' ? 'Método de pago' : 'Payment method'}>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-dim">{lang === 'es' ? 'Método de pago' : 'Payment method'}</p>
          <p className="mt-1 text-sm font-semibold text-gold">USDT · BEP20</p>
          <p className="mt-0.5 text-[10px] text-dim">BNB Smart Chain</p>
        </section>

        {item && <NowPaymentsCheckout purchase={{upgrade:item}} purpose="upgrade" ready={Boolean(quote?.available)}
          blockedByOther={Boolean(order && (['review','detected','confirmed','activating'].includes(order.status) || (order.status==='awaiting_payment'&&!expired)))}
          onOpenChange={setProviderOrderOpen} onActivated={refreshAfterProvider} />}

        {!available ? (
          <p role="status" className="rounded-lg border border-amber-400/30 bg-amber-400/5 px-3 py-3 text-xs leading-relaxed text-amber-200">
            {lang === 'es' ? 'No pudimos abrir esta compra. Inténtalo nuevamente o contacta a soporte si el problema continúa.' : 'Unable to open this purchase. Try again or contact support if the problem continues.'}
          </p>
        ) : null}

        {error ? <p role="alert" className="rounded-lg border border-red-400/25 bg-red-400/5 px-3 py-3 text-xs text-red-300">{error}</p> : null}

        {order ? (
          <section className="flex flex-col gap-4 rounded-xl border border-gold/25 bg-gold/[0.04] p-4" aria-live="polite">
            <div className="flex items-start gap-3">
              {activated ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-neon-green" aria-hidden="true" /> : <Clock3 className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />}
              <div>
                <p className="text-sm font-semibold text-ink">
                  {activated
                    ? (lang === 'es' ? 'Pago confirmado y ampliación activada' : 'Payment confirmed and upgrade activated')
                    : order.status === 'review'
                      ? (lang === 'es' ? 'Pago en revisión' : 'Payment under review')
                      : expired
                        ? (lang === 'es' ? 'La orden venció' : 'The order expired')
                        : (lang === 'es' ? 'Esperando confirmación de blockchain' : 'Waiting for blockchain confirmation')}
                </p>
                <p className="mt-1 text-xs text-dim">USDT · BEP20</p>
              </div>
            </div>

            {order.status === 'awaiting_payment' && order.address && !expired ? (
              <div className="flex flex-col gap-3 border-t border-white/10 pt-4">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-dim">{lang === 'es' ? 'Importe exacto' : 'Exact amount'}</p>
                    <p className="mt-1 font-display text-2xl font-bold text-gold">{order.amount} USDT</p>
                  </div>
                  <button type="button" onClick={() => void copy(String(order.amount), 'amount')} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gold/30 px-3 text-xs font-semibold text-gold hover:bg-gold/10">
                    <Copy className="size-3.5" aria-hidden="true" />
                    {copied === 'amount' ? (lang === 'es' ? 'Copiado' : 'Copied') : (lang === 'es' ? 'Copiar' : 'Copy')}
                  </button>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-dim">{lang === 'es' ? 'Dirección oficial' : 'Official address'}</p>
                  <p className="mt-2 break-all rounded-lg border border-white/10 bg-black/35 p-3 font-mono text-xs leading-relaxed text-ink">{order.address}</p>
                  <button type="button" onClick={() => void copy(order.address!, 'address')} className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-3 text-xs font-semibold text-ink hover:bg-white/[0.04]">
                    <Copy className="size-3.5" aria-hidden="true" />
                    {copied === 'address' ? (lang === 'es' ? 'Dirección copiada' : 'Address copied') : (lang === 'es' ? 'Copiar dirección' : 'Copy address')}
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <div className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/[0.025] p-3">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
          <p className="text-[10px] leading-relaxed text-dim">
            {lang === 'es'
              ? 'El importe y los permisos se validan en el servidor. No envíes fondos por una red distinta de la indicada en la orden.'
              : 'The amount and permissions are validated on the server. Do not send funds through a network other than the one shown in the order.'}
          </p>
        </div>
      </div>
    </Modal>
  )
}
