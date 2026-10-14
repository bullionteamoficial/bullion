import { Benefits } from '@/components/benefits'
import { Configurator } from '@/components/configurator'
import { DashboardPreview } from '@/components/dashboard-preview'
import { FinalCta } from '@/components/final-cta'
import { Hero } from '@/components/hero'
import { StartSteps } from '@/components/start-steps'
import { FaqPreview, Trust } from '@/components/trust-faq'

export default function Page() {
  return (
    <>
      <Hero />
      <Configurator location="home-configurator" />
      <DashboardPreview />
      <Benefits />
      <StartSteps />
      <Trust />
      <FaqPreview />
      <FinalCta />
    </>
  )
}
