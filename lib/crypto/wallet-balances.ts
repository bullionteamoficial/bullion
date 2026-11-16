import 'server-only'
import { assertBscMainnet, BSC_USDT_CONTRACT, BALANCE_READ_RPC_URL, rpc } from './server'
import { BULLION_BEP20_WALLETS, fromTokenUnits } from './wallet-registry'
import { tokenUnits } from './verify-bep20'

export type WalletBalance = {
  id: string
  name: string
  address: string
  usdt: string | null
  bnb: string | null
  error: string | null
}
export type WalletSummary = {
  configured: boolean
  updatedAt: string | null
  totalUsdt: string | null
  wallets: WalletBalance[]
}

/**
 * Read-only BSC balance monitor. Balances on chain are NOT sales,
 * and these wallet addresses alone don't authorize moving funds.
 */
export async function getBullionWalletSummary(): Promise<WalletSummary> {
  const defaults = BULLION_BEP20_WALLETS.map(wallet => ({...wallet,usdt:null,bnb:null,error:null}))
  const url = BALANCE_READ_RPC_URL
  if (!url?.startsWith('https://')) {
    return { configured:false, updatedAt:null, totalUsdt:null, wallets: defaults }
  }
  try {
    await assertBscMainnet(url)
    const token = BSC_USDT_CONTRACT
    const decimalsData = await rpc<string>('eth_call',[{to:token,data:'0x313ce567'},'latest'],url)
    const decimals = Number(BigInt(decimalsData))
    // Fail closed if token metadata differs from our verified USDT configuration.
    if (decimals !== 18) throw Error('Token decimal configuration mismatch')
    const balances:WalletBalance[] = await Promise.all(BULLION_BEP20_WALLETS.map(async wallet => {
      try {
        const balanceOfData='0x70a08231' + wallet.address.slice(2).toLowerCase().padStart(64,'0')
        const [tokenBalance,gasBalance]=await Promise.all([
          rpc<string>('eth_call',[{to:token,data:balanceOfData},'latest'],url),
          rpc<string>('eth_getBalance',[wallet.address,'latest'],url),
        ])
        return {
          ...wallet,
          usdt:fromTokenUnits(BigInt(tokenBalance),decimals),
          bnb:fromTokenUnits(BigInt(gasBalance),18),
          error:null,
        }
      } catch {
        return {...wallet,usdt:null,bnb:null,error:'No se pudo consultar esta dirección'}
      }
    }))
    const valid = balances.every(b=>b.usdt!==null)
    const total = valid
      ? fromTokenUnits(balances.reduce((sum,b)=>sum + tokenUnits(b.usdt ?? '0',18),0n),18)
      : null
    // The total should never be shown as a verified value if one wallet RPC request failed.
    return { configured:true, updatedAt:new Date().toISOString(), totalUsdt:total, wallets:balances }
  } catch {
    return { configured:false, updatedAt:null, totalUsdt:null,
      wallets: defaults.map(wallet=>({...wallet,error:'Proveedor de blockchain no disponible o token sin verificar'})) }
  }
}
