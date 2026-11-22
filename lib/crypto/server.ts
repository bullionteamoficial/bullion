import 'server-only'
import { EVM_ADDRESS } from './verify-bep20'

/** Verified Binance-Peg USDT on BNB Smart Chain mainnet (18 decimals). */
export const BSC_USDT_CONTRACT = '0x55d398326f99059ff775485246999027b3197955'
export const PAYMENT_CHAIN_ID = 56
export const TOKEN_DECIMALS = 18
export const PAYMENT_CONFIRMATIONS = 12
export const CHECKOUT_LIMIT = 15

/** Public read-only RPC for wallet balances (not payment detection). */
export const BALANCE_READ_RPC_URL = process.env.BULLION_BEP20_BALANCE_RPC_URL

export function checkoutEnabled(): boolean {
  return process.env.BULLION_CRYPTO_CHECKOUT_ENABLED === 'true' &&
    (process.env.BULLION_BEP20_TOKEN_CONTRACT ?? '').toLowerCase() === BSC_USDT_CONTRACT &&
    Boolean(process.env.BULLION_BEP20_RPC_URL?.startsWith('https://'))
}

export function checkoutContract(): string {
  const contract = process.env.BULLION_BEP20_TOKEN_CONTRACT ?? ''
  if (!EVM_ADDRESS.test(contract) || contract.toLowerCase() !== BSC_USDT_CONTRACT) throw Error('Unverified BEP20 token contract')
  return contract.toLowerCase()
}

/** Read-only RPC calls may be retried once on transient provider throttling. */
export async function rpc<T>(method: string, params: unknown[], explicitUrl?: string): Promise<T> {
  const url = explicitUrl ?? process.env.BULLION_BEP20_RPC_URL
  if (!url || !url.startsWith('https://')) throw Error('Invalid blockchain RPC configuration')
  const payload = JSON.stringify({jsonrpc:'2.0',id:1,method,params})
  for (let attempt = 0; attempt < 2; attempt++) {
    let response: Response
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: payload,
        cache:'no-store',
        signal: AbortSignal.timeout(10000),
      })
    } catch (error) {
      if (attempt === 0 && (error instanceof TypeError ||
          (error instanceof Error && error.name === 'TimeoutError'))) {
        await new Promise(resolve => setTimeout(resolve, 350))
        continue
      }
      throw error
    }
    if (!response.ok) {
      if (attempt === 0 && [429, 502, 503, 504].includes(response.status)) {
        await new Promise(resolve => setTimeout(resolve, 350))
        continue
      }
      throw Error(`Blockchain RPC unavailable (${method}, HTTP ${response.status})`)
    }
    const body: {result?:T;error?:{code?:number;message?:string}} = await response.json()
    if (body.error) {
      // Only numeric codes are logged; provider messages and credentialed URLs
      // must never be printed to application logs.
      const code = typeof body.error.code === 'number' ? body.error.code : null
      if (attempt === 0 && code === -32005) {
        await new Promise(resolve => setTimeout(resolve, 350))
        continue
      }
      throw Error(`Blockchain RPC returned error (${method}${code === null ? '' : ', code ' + code})`)
    }
    if (body.result === undefined || body.result === null) {
      throw Error(`Blockchain RPC returned error (${method}, missing result)`)
    }
    return body.result
  }
  throw Error(`Blockchain RPC unavailable (${method})`)
}

export async function assertBscMainnet(explicitUrl?: string): Promise<bigint> {
  const chain = await rpc<string>('eth_chainId',[],explicitUrl)
  if (BigInt(chain) !== 56n) throw Error('RPC chain mismatch')
  return BigInt(await rpc<string>('eth_blockNumber',[],explicitUrl))
}

/** Refuse payment creation if the blockchain provider cannot retrieve token logs. */
export async function assertPaymentRpcReady(): Promise<bigint> {
  const head = await assertBscMainnet()
  const contract = checkoutContract()
  const decimals = await rpc<string>('eth_call',[{to:contract,data:'0x313ce567'},'latest'])
  if (BigInt(decimals) !== 18n) throw Error('Token decimals mismatch')
  // The public BNB Chain endpoints intentionally disable eth_getLogs.
  // A tiny, recipient-filtered block query tests provider capability.
  const unusedRecipientTopic = '0x' + '0'.repeat(24) + '0'.repeat(39) + '1'
  const block = '0x' + head.toString(16)
  const logs = await rpc<unknown[]>('eth_getLogs',[{
    address:contract,fromBlock:block,toBlock:block,
    topics:['0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',
      null,unusedRecipientTopic],
  }])
  if (!Array.isArray(logs)) throw Error('Payment RPC does not support eth_getLogs')
  return head
}
