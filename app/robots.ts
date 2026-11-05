import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/dashboard', '/api', '/auth', '/login', '/register', '/forgot-password', '/update-password', '/entorno-en-preparacion'] },
    sitemap: SITE_URL + '/sitemap.xml',
  }
}
