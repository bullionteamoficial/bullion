import { Benefits } from '@/components/benefits'
import { FinalCta } from '@/components/final-cta'
import { Hero } from '@/components/hero'
import { NetworksPowers } from '@/components/networks-powers'
import { StartSteps } from '@/components/start-steps'
import { FaqPreview, Trust } from '@/components/trust-faq'

export default function Page() {
  return (
    <>
      <Hero />
      <Benefits />
      <NetworksPowers />
      <StartSteps />
      <Trust />
      <FaqPreview />
      <FinalCta />
    </>
  )
}
