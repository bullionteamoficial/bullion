import type { MetadataRoute } from 'next'
import { academySitemap } from '@/lib/academy'
import { SITE_URL } from '@/lib/site'
import { SEO_SLUGS } from '@/lib/content'

export default function sitemap(): MetadataRoute.Sitemap {
  const sitePages = ['/', '/en', '/es', `/en/${SEO_SLUGS.mobileBitcoin.en}`, `/es/${SEO_SLUGS.mobileBitcoin.es}`, `/en/${SEO_SLUGS.affordableCloudMining.en}`, `/es/${SEO_SLUGS.affordableCloudMining.es}`, `/en/${SEO_SLUGS.bitcoinWithoutHardware.en}`, `/es/${SEO_SLUGS.bitcoinWithoutHardware.es}`, '/how-it-works', '/plans', '/before-you-start', '/help', '/contact']
    .map(path => ({ url: new URL(path, SITE_URL).href }))
  return [...sitePages, ...academySitemap()]
}
