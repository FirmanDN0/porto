import type { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'
import { getSiteBaseUrl } from '@/lib/validation'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteBaseUrl()
  const entries: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: 'monthly', priority: 1 },
    { url: `${baseUrl}/projects`, changeFrequency: 'weekly', priority: 0.8 },
  ]
  const supabase = await createClient()
  if (!supabase) return entries

  const { data: projects, error } = await supabase
    .from('projects')
    .select('slug, updated_at')
    .eq('is_published', true)
    .eq('is_visible', true)
    .eq('status', 'published')
    .order('display_order', { ascending: true })

  if (error) {
    console.error('[sitemap] failed to query projects:', error.message)
    return entries
  }

  for (const project of projects ?? []) {
    entries.push({
      url: `${baseUrl}/projects/${project.slug}`,
      lastModified: project.updated_at ? new Date(project.updated_at) : undefined,
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  }
  return entries
}
