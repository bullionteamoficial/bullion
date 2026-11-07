/**
 * BULLION BEP20 payment-proof validation. Pure functions: no wallet secrets.
 * Mainnet BNB Smart Chain, official contract must be verified at activation time.
 * A receipt alone is NOT sufficient to activate a license: caller must check
 * current canonical block, confirmations, order ownership, address allocation,
 * price eligibility, and atomically consume the unique transfer event.
 */
export const BSC_MAINNET_CHAIN_ID = 56
export const ERC20_TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'
export const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/
export const EVM_TX = /^0x[0-9a-fA-F]{64}$/

export type TransferLog = {
  address: string
  topics: string[]
  data: string
  logIndex: string
  removed?: boolean
}
export type TxReceipt = {
  status: string
  blockNumber: string
  transactionHash: string
  logs: TransferLog[]
}
export type ExpectedPayment = {
  txHash: string
  tokenContract: string
  receiveAddress: string
  amountRaw: bigint
  tokenDecimals: number
  minConfirmations: number
  /** When processing an indexed event, match THIS log, not a similar one in the same tx. */
  expectedLogIndex?: number
}
export type VerifiedPayment = { ok: true; logIndex: number; blockNumber: bigint; amountRaw: bigint }
export type PaymentFailure = { ok: false; reason: string }

const addressTopic = (address: string) => '0x' + '0'.repeat(24) + address.slice(2).toLowerCase()

export function verifyBep20Transfer(
  receipt: TxReceipt | null,
  latestBlock: bigint,
  expected: ExpectedPayment,
): VerifiedPayment | PaymentFailure {
  if (!receipt || receipt.status !== '0x1') return { ok: false, reason: 'transaction_failed_or_unavailable' }
  if (!EVM_TX.test(expected.txHash) || !EVM_ADDRESS.test(expected.tokenContract) ||
      !EVM_ADDRESS.test(expected.receiveAddress) ||
      receipt.transactionHash.toLowerCase() !== expected.txHash.toLowerCase()) {
    return { ok: false, reason: 'invalid_transaction_or_destination' }
  }
  if (!Number.isInteger(expected.tokenDecimals) || expected.tokenDecimals < 0 ||
      expected.tokenDecimals > 18 || expected.amountRaw <= 0n ||
      !Number.isInteger(expected.minConfirmations) || expected.minConfirmations < 1 ||
      (expected.expectedLogIndex !== undefined && (!Number.isSafeInteger(expected.expectedLogIndex) || expected.expectedLogIndex < 0))) {
    return { ok: false, reason: 'invalid_payment_configuration' }
  }
  let block: bigint
  try { block = BigInt(receipt.blockNumber) } catch { return { ok: false, reason: 'invalid_block' } }
  if (block <= 0n || latestBlock < block ||
      latestBlock - block + 1n < BigInt(expected.minConfirmations)) {
    return { ok: false, reason: 'insufficient_confirmations' }
  }
  for (const log of receipt.logs ?? []) {
    if (log.removed ||
        log.address.toLowerCase() !== expected.tokenContract.toLowerCase() ||
        log.topics?.length !== 3 ||
        log.topics[0]?.toLowerCase() !== ERC20_TRANSFER_TOPIC ||
        log.topics[2]?.toLowerCase() !== addressTopic(expected.receiveAddress)) continue
    try {
      if (!/^0x[0-9a-fA-F]{64}$/.test(log.data)) continue
      const raw = BigInt(log.data)
      if (raw !== expected.amountRaw) continue
      const idx = Number(BigInt(log.logIndex))
      if (!Number.isSafeInteger(idx) || idx < 0 ||
          (expected.expectedLogIndex !== undefined && idx !== expected.expectedLogIndex)) continue
      return { ok: true, logIndex: idx, blockNumber: block, amountRaw: raw }
    } catch { continue }
  }
  return { ok: false, reason: 'matching_transfer_not_found' }
}

/** Convert a decimal token quote to exact integer base units, no floats. */
export function tokenUnits(decimal: string, decimals: number): bigint {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) throw Error('invalid_decimals')
  if (!/^(0|[1-9]\d*)(\.\d+)?$/.test(decimal)) throw Error('invalid_amount')
  const [whole, fraction = ''] = decimal.split('.')
  if (fraction.length > decimals) throw Error('precision_exceeded')
  return BigInt(whole) * (10n ** BigInt(decimals)) + BigInt(fraction.padEnd(decimals, '0') || '0')
}
