import type { MetadataRoute } from 'next'
import { getSiteBaseUrl } from '@/lib/validation'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteBaseUrl()
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin'] },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
