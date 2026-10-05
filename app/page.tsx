import { Faq } from '@/components/faq'
import { FinalCta } from '@/components/final-cta'
import { Footer } from '@/components/footer'
import { GetAccess } from '@/components/get-access'
import { Hero } from '@/components/hero'
import { HowItWorks } from '@/components/how-it-works'
import { Navbar } from '@/components/navbar'
import { NetworkVsPower } from '@/components/network-vs-power'
import { Networks } from '@/components/networks'
import { PlatformPreview } from '@/components/platform-preview'
import { Powers } from '@/components/powers'
import { Pricing } from '@/components/pricing'
import { Security } from '@/components/security'
import { WhyBullion } from '@/components/why-bullion'

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <WhyBullion />
        <Networks />
        <NetworkVsPower />
        <Powers />
        <HowItWorks />
        <Pricing />
        <GetAccess />
        <PlatformPreview />
        <Security />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  )
}
