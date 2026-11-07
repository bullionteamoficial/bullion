import 'server-only'
import { EVM_ADDRESS } from './verify-bep20'

export const PAYMENT_CHAIN_ID = 56
export const TOKEN_DECIMALS = 18
export const PAYMENT_CONFIRMATIONS = 12
export const CHECKOUT_LIMIT = 15

export function checkoutEnabled(): boolean {
  return process.env.BULLION_CRYPTO_CHECKOUT_ENABLED === 'true' &&
    EVM_ADDRESS.test(process.env.BULLION_BEP20_TOKEN_CONTRACT ?? '') &&
    Boolean(process.env.BULLION_BEP20_RPC_URL?.startsWith('https://'))
}

export function checkoutContract(): string {
  const contract = process.env.BULLION_BEP20_TOKEN_CONTRACT ?? ''
  if (!EVM_ADDRESS.test(contract)) throw Error('BEP20 token contract is not configured')
  return contract.toLowerCase()
}

export async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  const url = process.env.BULLION_BEP20_RPC_URL
  if (!url || !url.startsWith('https://')) throw Error('Invalid blockchain RPC configuration')
  const result = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({jsonrpc:'2.0',id:1,method,params}),
    cache:'no-store',
    signal: AbortSignal.timeout(10000),
  })
  if (!result.ok) throw Error('Blockchain RPC unavailable')
  const response: {result?:T;error?:{message?:string}} = await result.json()
  if (response.error || response.result === undefined || response.result === null) throw Error('Blockchain RPC returned error')
  return response.result
}

export async function assertBscMainnet(): Promise<bigint> {
  const chain = await rpc<string>('eth_chainId',[])
  if (BigInt(chain) !== 56n) throw Error('RPC chain mismatch')
  return BigInt(await rpc<string>('eth_blockNumber',[]))
}
