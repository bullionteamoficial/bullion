import 'server-only'

import { getOutreachAdminClient } from '@/lib/outreach-server'

export type AdminCryptoOrder = {
  id: string
  user_id: string
  receive_address_id: string | null
  amount_usdt: string | number
  networks: string[]
  status: string
  tx_hash: string | null
  created_at: string
  expires_at: string
}
export async function getAdminCryptoOrders(): Promise<{
  configured: boolean
  orders: AdminCryptoOrder[]
  labels: Record<string,string>
}> {
  const client = getOutreachAdminClient()
  if (!client) return { configured:false,orders:[],labels:{} }
  const [ordersResult,walletsResult] = await Promise.all([
    client.from('crypto_checkout_orders')
      .select('id,user_id,receive_address_id,amount_usdt,networks,status,tx_hash,created_at,expires_at')
      .order('created_at',{ascending:false}).limit(30),
    client.from('crypto_receive_addresses').select('id,label,address'),
  ])
  if (ordersResult.error || walletsResult.error) return {configured:false,orders:[],labels:{}}
  const labels:Record<string,string>={}
  for (const wallet of walletsResult.data ?? []) {
    labels[wallet.id] = wallet.label || wallet.address?.slice(0,10) || 'Wallet'
  }
  return {configured:true,orders:(ordersResult.data ?? []) as AdminCryptoOrder[],labels}
}
