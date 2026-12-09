import type { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const entries: MetadataRoute.Sitemap = [{ url: baseUrl, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 }]
  const supabase = await createClient()
  if (!supabase) return entries

  const { data: projects } = await supabase.from('projects').select('slug, updated_at').eq('is_published', true).eq('is_visible', true).eq('status', 'published')
  for (const project of projects ?? []) {
    entries.push({ url: `${baseUrl}/projects/${project.slug}`, lastModified: project.updated_at ? new Date(project.updated_at) : undefined, changeFrequency: 'monthly', priority: 0.7 })
  }
  entries.push({ url: `${baseUrl}/projects`, changeFrequency: 'weekly', priority: 0.8 })
  return entries
}
