import type { Metadata } from 'next'
import { HomeMoreDetails } from '@/components/home-more-details'
import { Configurator } from '@/components/configurator'
import { DashboardPreview } from '@/components/dashboard-preview'
import { FinalCta } from '@/components/final-cta'
import { TelegramCommunity } from '@/components/telegram-community'
import { Hero } from '@/components/hero'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default function Page() {
  return (
    <>
      <Hero />
      <Configurator location="home-configurator" />
      <DashboardPreview />
      <HomeMoreDetails />
      <TelegramCommunity />
      <FinalCta />
    </>
  )
}
