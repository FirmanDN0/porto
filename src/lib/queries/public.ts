import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'

function logIfError(label: string, error: { message: string } | null) {
  if (error) {
    console.error(`[public-query] ${label}:`, error.message)
  }
}

export const getPublicData = cache(async () => {
  const supabase = await createClient()
  if (!supabase) {
    return {
      profile: null,
      settings: null,
      sections: [],
      projects: [],
      categories: [],
      skills: [],
      skillCategories: [],
      education: [],
      experiences: [],
      certifications: [],
      socialLinks: [],
    }
  }

  const [
    profile,
    settings,
    sections,
    projects,
    categories,
    skills,
    skillCategories,
    education,
    experiences,
    certifications,
    socialLinks,
  ] = await Promise.all([
    supabase.from('public_profiles').select('*').limit(1).maybeSingle(),
    supabase.from('site_settings').select('*').limit(1).maybeSingle(),
    supabase.from('site_sections').select('*').order('display_order', { ascending: true }),
    supabase
      .from('projects')
      .select('*')
      .eq('is_published', true)
      .eq('is_visible', true)
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('display_order', { ascending: true }),
    supabase.from('project_categories').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('skills').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('skill_categories').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('education').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('experiences').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('certifications').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('social_links').select('*').eq('is_visible', true).order('display_order'),
  ])

  logIfError('public_profiles', profile.error)
  logIfError('site_settings', settings.error)
  logIfError('site_sections', sections.error)
  logIfError('projects', projects.error)
  logIfError('project_categories', categories.error)
  logIfError('skills', skills.error)
  logIfError('skill_categories', skillCategories.error)
  logIfError('education', education.error)
  logIfError('experiences', experiences.error)
  logIfError('certifications', certifications.error)
  logIfError('social_links', socialLinks.error)

  return {
    profile: profile.data,
    settings: settings.data,
    sections: sections.data ?? [],
    projects: projects.data ?? [],
    categories: categories.data ?? [],
    skills: skills.data ?? [],
    skillCategories: skillCategories.data ?? [],
    education: education.data ?? [],
    experiences: experiences.data ?? [],
    certifications: certifications.data ?? [],
    socialLinks: socialLinks.data ?? [],
  }
})

export const getPublishedProject = cache(async (slug: string) => {
  const supabase = await createClient()
  if (!supabase) return null

  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .eq('is_visible', true)
    .eq('status', 'published')
    .maybeSingle()

  logIfError(`project(${slug})`, projectError)
  if (!project) return null

  const [images, technologies] = await Promise.all([
    supabase.from('project_images').select('*').eq('project_id', project.id).order('display_order'),
    supabase.from('project_technologies').select('technology_id, technologies(*)').eq('project_id', project.id),
  ])

  logIfError(`project_images(${slug})`, images.error)
  logIfError(`project_technologies(${slug})`, technologies.error)

  return {
    project,
    images: images.data ?? [],
    technologies: technologies.data?.map((row: any) => row.technologies).filter(Boolean) ?? [],
  }
})
