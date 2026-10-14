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
  const { data, error } = await supabase.rpc('admin_license_overview', {
    p_search: search || null,
    p_status: status,
    p_page: page,
    p_page_size: ADMIN_PAGE_SIZE,
  })

  if (error) throw new Error('Unable to load administrative overview')

  const { data: metricData, error: metricError } = await supabase.rpc('admin_license_metrics')
  if (metricError) throw new Error('Unable to load administrative metrics')

  const rows = (data ?? []) as AdminClient[]
  const metrics = (metricData?.[0] ?? {}) as {
    total_clients?: number
    active_licenses?: number
    expired_licenses?: number
  }
  const totalFiltered = rows[0]?.total_filtered ?? 0

  return {
    rows,
    metrics: {
      totalClients: metrics.total_clients ?? 0,
      activeLicenses: metrics.active_licenses ?? 0,
      expiredLicenses: metrics.expired_licenses ?? 0,
    },
    hasNextPage: totalFiltered > page * ADMIN_PAGE_SIZE,
  }
}
