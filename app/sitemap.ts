import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/how-it-works', '/plans', '/before-you-start', '/help', '/contact',
    '/academy/en', '/academy/es',
    '/academy/en/proof-of-work', '/academy/es/proof-of-work',
    '/academy/en/mining-software-checklist', '/academy/es/mining-software-checklist']
    .map(path => ({ url: new URL(path, SITE_URL).href }))
}
