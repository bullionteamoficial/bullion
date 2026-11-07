import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { scanCryptoOrders } from '@/lib/crypto/scan-orders'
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
  try {
    const result = await scanCryptoOrders()
    return NextResponse.json(result,{headers:{'Cache-Control':'no-store'}})
  } catch (error) {
    console.error('BULLION crypto monitor failed',error instanceof Error ? error.message : 'unknown')
    return NextResponse.json({error:'monitor_unavailable'},{status:503})
  }
}
