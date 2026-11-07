/** Method catalog for the future BULLION multi-chain checkout.
 * The existing BEP20 purchase flow is intentionally NOT routed through this catalog.
 * No method other than the legacy method may be displayed as payable or create orders.
 * New chains require independently verified addresses, contract, RPC/indexer,
 * finality, exact-amount reconciliation, idempotency and a real transfer test.
 */
export type PaymentMethodId =
  | 'usdt-bep20'
  | 'usdt-trc20'
  | 'usdt-erc20'
  | 'usdc-base'
  | 'btc-bitcoin'

export type PaymentMethod = {
  id: PaymentMethodId
  symbol: 'USDT' | 'USDC' | 'BTC'
  network: string
  family: 'evm' | 'tron' | 'bitcoin'
  chainId: number | null
  contract: string | null
  decimals: number
  implementation: 'legacy-bep20' | 'disabled'
  addressType: 'evm' | 'tron-base58' | 'bitcoin'
}

export const PAYMENT_METHODS: Readonly<Record<PaymentMethodId, Readonly<PaymentMethod>>> = {
  'usdt-bep20': {
    id: 'usdt-bep20', symbol: 'USDT', network: 'BNB Smart Chain (BEP20)',
    family: 'evm', chainId: 56, contract: '0x55d398326f99059ff775485246999027b3197955',
    decimals: 18, implementation: 'legacy-bep20', addressType: 'evm',
  },
  'usdt-trc20': {
    id: 'usdt-trc20', symbol: 'USDT', network: 'Tron (TRC20)',
    family: 'tron', chainId: null, contract: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
    decimals: 6, implementation: 'disabled', addressType: 'tron-base58',
  },
  'usdt-erc20': {
    id: 'usdt-erc20', symbol: 'USDT', network: 'Ethereum (ERC20)',
    family: 'evm', chainId: 1, contract: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    decimals: 6, implementation: 'disabled', addressType: 'evm',
  },
  'usdc-base': {
    id: 'usdc-base', symbol: 'USDC', network: 'Base',
    family: 'evm', chainId: 8453, contract: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    decimals: 6, implementation: 'disabled', addressType: 'evm',
  },
  'btc-bitcoin': {
    id: 'btc-bitcoin', symbol: 'BTC', network: 'Bitcoin mainnet',
    family: 'bitcoin', chainId: null, contract: null,
    decimals: 8, implementation: 'disabled', addressType: 'bitcoin',
  },
}

/** For future APIs, deliberately return only methods with a deployed verifier.
 * A catalog entry is never proof that payment detection works.
 */
export function isPaymentMethodImplemented(id: string): boolean {
  return id === 'usdt-bep20'
}

export function listPlannedMethods(): Readonly<PaymentMethod>[] {
  return Object.values(PAYMENT_METHODS).filter((m) => m.implementation === 'disabled')
}
