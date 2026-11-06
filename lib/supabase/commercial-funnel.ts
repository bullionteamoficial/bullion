import 'server-only'

import { getOutreachAdminClient } from '@/lib/outreach-server'

export type FunnelWindow = '7d' | '30d' | 'all'

export type CommercialFunnel = {
  window: FunnelWindow
  registered: number
  confirmed: number
  requested: number
  paid: number
  requestCount: number
  confirmedPayments: number
  firstMonthRevenueUsd: number
  lifetimeRevenueUsd: number
  oldestRegistration: string | null
  updatedAt: string
  error: boolean
}

const empty = (window: FunnelWindow): CommercialFunnel => ({
  window, registered: 0, confirmed: 0, requested: 0, paid: 0,
  requestCount: 0, confirmedPayments: 0, firstMonthRevenueUsd: 0,
  lifetimeRevenueUsd: 0, oldestRegistration: null, updatedAt: new Date().toISOString(), error: true,
})

/**
 * Registration-cohort conversion, for admins only. The enrollment window applies
 * to registered users; requests and payments are attributed to those users even
 * if they happened later. This is intentionally distinct from pageview analytics.
 *
 * Call only behind /admin/layout.tsx (requireAdmin).
 */
export async function getCommercialFunnel(window: FunnelWindow): Promise<CommercialFunnel> {
  const db = getOutreachAdminClient()
  if (!db) return empty(window)
  try {
    const [usersResult, requestsResult, paymentsResult] = await Promise.all([
      db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      db.from('access_requests').select('user_id,created_at').limit(1000),
      db.from('commercial_payments').select('user_id,kind,amount_usd,confirmed_at').limit(1000),
    ])
    if (usersResult.error || requestsResult.error || paymentsResult.error ||
      usersResult.data.users.length >= 1000 ||
      (requestsResult.data?.length ?? 0) >= 1000 ||
      (paymentsResult.data?.length ?? 0) >= 1000) return empty(window)

    const now = new Date()
    const cutoff = window === 'all' ? null :
      new Date(now.getTime() - (window === '7d' ? 7 : 30) * 24 * 60 * 60 * 1000)
    const users = usersResult.data.users.filter(user =>
      !cutoff || new Date(user.created_at).getTime() >= cutoff.getTime())
    const ids = new Set(users.map(user => user.id))
    const requestRows = (requestsResult.data ?? []).filter(row => ids.has(row.user_id))
    const firstPayments = (paymentsResult.data ?? []).filter(row => ids.has(row.user_id) && row.kind === 'first_month')
    const allPayments = (paymentsResult.data ?? []).filter(row => ids.has(row.user_id))
    const requestedIds = new Set(requestRows.map(row => row.user_id))
    const paidIds = new Set(firstPayments.map(row => row.user_id))
    return {
      window,
      registered: users.length,
      confirmed: users.filter(user => Boolean(user.email_confirmed_at)).length,
      requested: requestedIds.size,
      paid: paidIds.size,
      requestCount: requestRows.length,
      confirmedPayments: allPayments.length,
      firstMonthRevenueUsd: firstPayments.reduce((sum, row) => sum + Number(row.amount_usd || 0), 0),
      lifetimeRevenueUsd: allPayments.reduce((sum, row) => sum + Number(row.amount_usd || 0), 0),
      oldestRegistration: users.length ? users.reduce((oldest, user) => user.created_at < oldest ? user.created_at : oldest, users[0].created_at) : null,
      updatedAt: now.toISOString(),
      error: false,
    }
  } catch {
    return empty(window)
  }
}
