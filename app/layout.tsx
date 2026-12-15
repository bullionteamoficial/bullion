import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono, Manrope } from 'next/font/google'
import { LanguageProvider } from '@/components/language-provider'
import { PwaProvider } from '@/components/pwa-provider'
import { UtmCapture } from '@/components/utm-capture'
import { ClientErrorMonitor } from '@/components/posthog-consent'
import { SITE_URL } from '@/lib/site'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'BULLION — Mining simulator, licensed by Network',
    template: '%s | BULLION',
  },
  description:
    'Mining simulation software on six Networks. Displayed amounts are illustrative, not actual earnings or withdrawable funds. Monthly software access licenses.',
  openGraph: {
    title: 'BULLION — Mining simulator, licensed by Network',
    description:
      'Interactive mining simulator with Network and Power settings. No actual mining earnings or withdrawable funds.',
    images: ['/images/bullion-mask.png'],
  },
  applicationName: 'BULLION',
  appleWebApp: { capable: true, title: 'BULLION', statusBarStyle: 'black-translucent' },
  icons: {
    icon: [
      { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0b0b0e',
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${manrope.variable} ${jetbrains.variable}`}>
      <body className="font-sans antialiased">
        <LanguageProvider>
          {children}
          <ClientErrorMonitor />
        </LanguageProvider>
        <PwaProvider />
        <UtmCapture />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
