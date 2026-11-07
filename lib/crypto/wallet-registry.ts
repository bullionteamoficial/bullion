import 'server-only'

/**
 * BULLION's public BNB Smart Chain receiving addresses.
 * Public-only watchlist: never store Trust Wallet recovery phrases or signing keys.
 * These addresses are NOT enabled for checkout automatically.
 */
export const BULLION_BEP20_WALLETS = [
  { id: 'bullion-1', name: 'BULLION #1', address: '0x131C2aE56e200601027a16B1E5468Cf0eB470755' },
  { id: 'bullion-2', name: 'BULLION #2', address: '0x2de3082e6BB48Dee78Cb8F231fc69A99C04b0Df7' },
  { id: 'bullion-3', name: 'BULLION #3', address: '0x3a63D972a5d7FBA817A4abb2b63Fa7C8A89BDe30' },
] as const

export function walletAddressTopic(address: string) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) throw Error('Invalid EVM wallet address')
  return '0x' + '0'.repeat(24) + address.slice(2).toLowerCase()
}

/** Format integer base units without relying on floating point. */
export function fromTokenUnits(raw: bigint, decimals = 18) {
  if (raw < 0n || decimals < 0 || decimals > 18 || !Number.isInteger(decimals)) {
    throw Error('Invalid token balance')
  }
  const divisor = 10n ** BigInt(decimals)
  const whole = raw / divisor
  const fraction = (raw % divisor).toString().padStart(decimals, '0').replace(/0+$/, '')
  return fraction ? whole.toString() + '.' + fraction : whole.toString()
}
