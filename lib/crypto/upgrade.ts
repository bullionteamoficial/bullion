import { NETWORK_OPTIONS, POWER_OPTIONS } from '@/lib/control-center-shared'
import { commercialSnapshot } from '@/lib/commercial'
import { PRICING, PRICING_VERSION } from '@/lib/pricing'

export type UpgradeItem =
  | { kind: 'network'; id: string }
  | { kind: 'power'; id: number }

export type UpgradeQuote =
  | {
      available: true
      item: UpgradeItem
      networks: string[]
      powers: number[]
      price: number
      renewal: number
      pricingVersion: string
    }
  | {
      available: false
      item: UpgradeItem
      reason: 'already_owned' | 'invalid_item' | 'price_requires_assistance'
    }

function orderedNetworks(values: readonly string[]) {
  const selected = new Set(values)
  return NETWORK_OPTIONS.filter((network) => selected.has(network))
}

function orderedPowers(values: readonly number[]) {
  const selected = new Set(values)
  return POWER_OPTIONS.filter((power) => selected.has(power))
}

export function quoteUpgrade(
  ownedNetworks: readonly string[],
  ownedPowers: readonly number[],
  item: UpgradeItem,
): UpgradeQuote {
  if (item.kind === 'network') {
    if (!(NETWORK_OPTIONS as readonly string[]).includes(item.id)) {
      return { available: false, item, reason: 'invalid_item' }
    }
    if (ownedNetworks.includes(item.id)) {
      return { available: false, item, reason: 'already_owned' }
    }
  } else {
    if (!(POWER_OPTIONS as readonly number[]).includes(item.id)) {
      return { available: false, item, reason: 'invalid_item' }
    }
    if (ownedPowers.includes(item.id)) {
      return { available: false, item, reason: 'already_owned' }
    }
  }

  const networks = orderedNetworks(
    item.kind === 'network' ? [...ownedNetworks, item.id] : ownedNetworks,
  )
  const powers = orderedPowers(
    item.kind === 'power' ? [...ownedPowers, item.id] : ownedPowers,
  )
  const snapshot = commercialSnapshot(networks, powers, false)
  const price = item.kind === 'network'
    ? PRICING.network
    : item.id === 2
      ? PRICING.powerX2
      : null

  if (price === null || snapshot.pricePending || snapshot.renewalPrice === null) {
    return { available: false, item, reason: 'price_requires_assistance' }
  }

  return {
    available: true,
    item,
    networks,
    powers,
    price,
    renewal: snapshot.renewalPrice,
    pricingVersion: `${PRICING_VERSION}-upgrade`,
  }
}
