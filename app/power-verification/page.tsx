'use client'

import { useEffect } from 'react'
import { Dashboard } from '@/components/dashboard'
import { readBasicProfileSnapshot, recordBasicProfileHit, toggleBasicProfileHitReviewed } from '@/lib/basic-profile-ledger'
import '../dashboard/dashboard.css'

export default function VerificationPage() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return
    Object.assign(window, { powerQA: { readBasicProfileSnapshot, recordBasicProfileHit, toggleBasicProfileHitReviewed } })
  }, [])
  if (process.env.NODE_ENV !== 'development') return null
  return <Dashboard userId="power-qa" username="Power QA" onLogout={() => undefined} onClearData={() => undefined} />
}
