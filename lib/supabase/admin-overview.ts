import 'server-only'

import { createClient } from '@/lib/supabase/server'

export const ADMIN_PAGE_SIZE = 25

export type LicenseStatus = 'all' | 'active' | 'expired' | 'future' | 'revoked' | 'none'

export type AdminClient = {
  user_id: string
  email: string | null
  registered_at: string
  license_status: Exclude<LicenseStatus, 'all'>
  expires_at: string | null
  total_filtered: number
}

export async function getAdminOverview(search: string, status: LicenseStatus, page: number) {
  const supabase = await createClient()
  // Both read-only RPCs are independent; avoid a second network waterfall.
  const [
    { data, error },
    { data: metricData, error: metricError },
  ] = await Promise.all([
    supabase.rpc('admin_license_overview', {
      p_search: search || null,
      p_status: status,
      p_page: page,
      p_page_size: ADMIN_PAGE_SIZE,
    }),
    supabase.rpc('admin_license_metrics'),
  ])

  if (error) throw new Error('Unable to load administrative overview')
  if (metricError) throw new Error('Unable to load administrative metrics')

  const rows = (data ?? []) as AdminClient[]
  const metrics = (metricData?.[0] ?? {}) as {
    total_clients?: number
    active_licenses?: number
    expired_licenses?: number
  }

  let totalFiltered = rows[0]?.total_filtered
  if (totalFiltered === undefined && page > 1) {
    const { data: firstPage, error: firstPageError } = await supabase.rpc('admin_license_overview', {
      p_search: search || null,
      p_status: status,
      p_page: 1,
      p_page_size: ADMIN_PAGE_SIZE,
    })
    if (firstPageError) throw new Error('Unable to determine filtered client count')
    totalFiltered = ((firstPage ?? []) as AdminClient[])[0]?.total_filtered ?? 0
  }

  totalFiltered ??= 0
  const pageEnd = Math.min(Number.MAX_SAFE_INTEGER, page * ADMIN_PAGE_SIZE)

  return {
    rows,
    metrics: {
      totalClients: metrics.total_clients ?? 0,
      activeLicenses: metrics.active_licenses ?? 0,
      expiredLicenses: metrics.expired_licenses ?? 0,
    },
    totalFiltered,
    hasNextPage: totalFiltered > pageEnd,
  }
}
