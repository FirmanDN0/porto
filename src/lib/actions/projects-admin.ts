'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/require-admin'

function text(formData: FormData, name: string) {
  const value = formData.get(name)
  if (value === null) return null
  const trimmed = String(value).trim()
  return trimmed || null
}

function jsonArray(formData: FormData, name: string) {
  const value = text(formData, name)
  if (!value) return []
  const parsed = JSON.parse(value)
  return Array.isArray(parsed) ? parsed : []
}

export async function saveProject(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = text(formData, '_id')
  const title = text(formData, 'title')
  const slug = text(formData, 'slug')
  if (!title || !slug) throw new Error('Title and slug are required.')

  const status = text(formData, 'status') || 'draft'
  const payload = {
    title,
    slug,
    short_description: text(formData, 'short_description'),
    detailed_description: text(formData, 'detailed_description'),
    category_id: text(formData, 'category_id'),
    thumbnail_url: text(formData, 'thumbnail_url'),
    cover_image_url: text(formData, 'cover_image_url'),
    development_start_date: text(formData, 'development_start_date'),
    development_end_date: text(formData, 'development_end_date'),
    status,
    project_role: text(formData, 'project_role'),
    github_url: text(formData, 'github_url'),
    live_demo_url: text(formData, 'live_demo_url'),
    additional_links: jsonArray(formData, 'additional_links'),
    background: text(formData, 'background'),
    problem_statement: text(formData, 'problem_statement'),
    proposed_solution: text(formData, 'proposed_solution'),
    features: jsonArray(formData, 'features'),
    development_process: text(formData, 'development_process'),
    technical_architecture: text(formData, 'technical_architecture'),
    outcomes: text(formData, 'outcomes'),
    is_featured: formData.get('is_featured') === 'on',
    is_published: status === 'published',
    is_visible: formData.get('is_visible') === 'on',
    display_order: Number(formData.get('display_order') || 0),
    seo_title: text(formData, 'seo_title'),
    seo_description: text(formData, 'seo_description'),
  }

  const result = id
    ? await supabase.from('projects').update(payload).eq('id', id).select('id').single()
    : await supabase.from('projects').insert(payload).select('id').single()
  if (result.error) throw new Error(result.error.message)

  const projectId = result.data.id
  await supabase.from('project_technologies').delete().eq('project_id', projectId)
  const technologyIds = formData.getAll('technology_ids').map((value) => String(value)).filter(Boolean)
  if (technologyIds.length > 0) {
    const { error } = await supabase.from('project_technologies').insert(technologyIds.map((technology_id) => ({ project_id: projectId, technology_id })))
    if (error) throw new Error(error.message)
  }

  await supabase.from('project_images').delete().eq('project_id', projectId)
  const gallery = jsonArray(formData, 'gallery')
  if (gallery.length > 0) {
    const images = gallery.map((item: any, index: number) => ({
      project_id: projectId,
      image_url: String(item.url || item.image_url || ''),
      alt_text: String(item.alt_text || ''),
      display_order: index,
    })).filter((item: { image_url: string }) => item.image_url)
    if (images.length > 0) await supabase.from('project_images').insert(images)
  }

  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath(`/projects/${slug}`)
  revalidatePath('/admin/projects')
  revalidatePath('/admin')
}

export async function deleteProject(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = text(formData, '_id')
  if (!id) throw new Error('Invalid project.')
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath('/admin/projects')
  revalidatePath('/admin')
}

export async function duplicateProject(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = text(formData, '_id')
  if (!id) throw new Error('Invalid project.')
  const { data: project, error } = await supabase.from('projects').select('*').eq('id', id).single()
  if (error || !project) throw new Error(error?.message || 'Project not found.')
  const duplicate = { ...project }
  delete duplicate.id
  delete duplicate.created_at
  delete duplicate.updated_at
  duplicate.title = `${duplicate.title} Copy`
  duplicate.slug = `${duplicate.slug}-copy-${Date.now().toString(36)}`
  duplicate.status = 'draft'
  duplicate.is_published = false
  duplicate.is_featured = false
  const { error: insertError } = await supabase.from('projects').insert(duplicate)
  if (insertError) throw new Error(insertError.message)
  revalidatePath('/admin/projects')
  revalidatePath('/admin')
}
