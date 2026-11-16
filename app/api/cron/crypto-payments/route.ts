import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { scanCryptoOrders } from '@/lib/crypto/scan-orders'
import { scanTronOrders } from '@/lib/crypto/scan-tron-orders'
import { probeTronRealTransfer, isTronReceiverActivated } from '@/lib/crypto/tron-server'
import { getOutreachAdminClient } from '@/lib/outreach-server'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET(request: Request) {
  const secret = process.env.BULLION_CRYPTO_CRON_SECRET
  const header = request.headers.get('authorization') ?? ''
  const supplied = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!secret || !supplied || Buffer.byteLength(secret)!==Buffer.byteLength(supplied) ||
      !timingSafeEqual(Buffer.from(secret),Buffer.from(supplied))) {
    return NextResponse.json({error:'unauthorized'},{status:401})
  }
  // Each network is scanned independently: a TRON outage must never stop BEP20.
  const [bep20,tron]=await Promise.allSettled([scanCryptoOrders(),scanTronOrders()])
  if(bep20.status==='rejected')console.error('BULLION BEP20 monitor failed',
    bep20.reason instanceof Error ? bep20.reason.message : 'unknown')
  if(tron.status==='rejected')console.error('BULLION TRON monitor failed',
    tron.reason instanceof Error ? tron.reason.message : 'unknown')
  if(bep20.status==='rejected'||tron.status==='rejected')
    return NextResponse.json({error:'monitor_partial_failure',bep20:bep20.status,tron:tron.status},
      {status:503,headers:{'Cache-Control':'no-store'}})
  // One-shot, secret-authenticated read-only proof against a real confirmed
  // USDT transfer. Does not create orders, debit wallets or credit licenses.
  if(new URL(request.url).searchParams.get('tron_canary')==='1'){
    try{
      const proof=await probeTronRealTransfer()
      return NextResponse.json({...bep20.value,tron:tron.value,tronCanary:proof},
        {status:proof.verified?200:503,headers:{'Cache-Control':'no-store'}})
    }catch(e){
      console.error('BULLION TRON canary could not verify public transfer',
        e instanceof Error?e.message:'unknown')
      return NextResponse.json({...bep20.value,tron:tron.value,
        tronCanary:{verified:false,reason:'provider_or_indexer_error'}},
        {status:503,headers:{'Cache-Control':'no-store'}})
    }
  }
  // One-off private read-only check for the three operator receiving accounts.
  if(new URL(request.url).searchParams.get('tron_wallets')==='1'){
    const admin=getOutreachAdminClient()
    if(!admin)return NextResponse.json({error:'service_unavailable'},{status:503})
    const {data:wallets,error}=await admin.from('crypto_payment_receivers_v2')
      .select('address,label').eq('payment_method_id','usdt-trc20').order('label')
    if(error||!wallets?.length)return NextResponse.json({error:'wallets_unavailable'},{status:503})
    const results=await Promise.allSettled(wallets.map(async w=>({
      label:w.label,
      activated:await isTronReceiverActivated(w.address)
    })))
    return NextResponse.json({tronWallets:results.map((r,i)=>r.status==='fulfilled'
      ? r.value : {label:wallets[i].label,activated:null})},
      {headers:{'Cache-Control':'no-store'}})
  }
  return NextResponse.json({...bep20.value,tron:tron.value},
    {headers:{'Cache-Control':'no-store'}})
}
