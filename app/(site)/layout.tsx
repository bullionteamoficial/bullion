import { Footer } from '@/components/footer'
import { MobileCtaBar } from '@/components/mobile-cta-bar'
import { Navbar } from '@/components/navbar'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pub min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
      <MobileCtaBar />
    </div>
  )
}
