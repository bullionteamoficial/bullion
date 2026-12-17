import type { Metadata } from 'next'
import { HomeMoreDetails } from '@/components/home-more-details'
import { Configurator } from '@/components/configurator'
import { DeferredDashboardPreview } from '@/components/deferred-dashboard-preview'
import { FinalCta } from '@/components/final-cta'
import { TelegramCommunity } from '@/components/telegram-community'
import { Hero } from '@/components/hero'
import { ValueMarquee } from '@/components/value-marquee'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default function Page() {
  return (
    <>
      <Hero />
      <ValueMarquee />
      <Configurator location="home-configurator" />
      <DeferredDashboardPreview />
      <HomeMoreDetails />
      <TelegramCommunity />
      <FinalCta />
    </>
  )
}
