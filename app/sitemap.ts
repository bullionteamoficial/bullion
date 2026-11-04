import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/how-it-works', '/plans', '/before-you-start', '/help', '/contact']
    .map(path => ({ url: new URL(path, SITE_URL).href }))
}
