import 'server-only'
import { createClient } from '@/lib/supabase/server'

export const SALES_PAGE_SIZE = 25

export type SalesStage = 'nuevo' | 'contactado' | 'interesado' | 'cerrado' | 'descartado'
export type RequestStatus = 'pending' | 'approved' | 'rejected' | null

export type SalesOpportunity = {
  user_id: string
  email: string | null
  registered_at: string
  stage: SalesStage
  note: string
  follow_up_on: string | null
  last_contact_at: string | null
  request_status: RequestStatus
  networks: string[]
  powers: number[]
  whatsapp_e164: string | null
  whatsapp_consent: boolean
  last_contact_channel: 'whatsapp' | 'telegram' | 'email' | 'phone' | null
}

type SalesOpportunityResult = {
  rows?: SalesOpportunity[]
  total_filtered?: number
  new_count?: number
  following_count?: number
  due_count?: number
}

export async function getSalesOpportunities(input: {
  search: string
  stage: string
  request: string
  order: string
  page: number
}) {
  const client = await createClient()
  const { data, error } = await client.rpc('admin_sales_opportunities', {
    p_search: input.search || null,
    p_stage: input.stage,
    p_request: input.request,
    p_order: input.order,
    p_page: input.page,
    p_page_size: SALES_PAGE_SIZE,
  })
  if (error) throw new Error('Unable to load sales opportunities')

  const result = (data ?? {}) as SalesOpportunityResult
  const totalFiltered = Number(result.total_filtered ?? 0)
  return {
    rows: result.rows ?? [],
    totalFiltered,
    hasNextPage: totalFiltered > input.page * SALES_PAGE_SIZE,
    metrics: {
      newCount: Number(result.new_count ?? 0),
      followingCount: Number(result.following_count ?? 0),
      dueCount: Number(result.due_count ?? 0),
    },
  }
}
