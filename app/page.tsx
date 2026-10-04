import { Faq } from '@/components/faq'
import { FinalCta } from '@/components/final-cta'
import { Footer } from '@/components/footer'
import { Hero } from '@/components/hero'
import { HowItWorks } from '@/components/how-it-works'
import { Navbar } from '@/components/navbar'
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
        <Powers />
        <HowItWorks />
        <Pricing />
        <PlatformPreview />
        <Security />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  )
}
