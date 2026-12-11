'use server'

import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/auth/require-admin'
import { isSafeHref, isSafeHttpUrl, normalizeHttpUrl } from '@/lib/validation'
import type { ActionResult } from '@/lib/actions/types'

function text(formData: FormData, name: string) {
  const value = formData.get(name)
  if (value === null) return null
  const trimmed = String(value).trim()
  return trimmed || null
}

function parseJsonArray(formData: FormData, name: string, label: string): { ok: true; data: any[] } | { ok: false; error: string } {
  const value = text(formData, name)
  if (!value) return { ok: true, data: [] }
  try {
    const parsed = JSON.parse(value)
    if (!Array.isArray(parsed)) return { ok: false, error: `${label} must be a JSON array.` }
    return { ok: true, data: parsed }
  } catch {
    return { ok: false, error: `${label} must contain valid JSON.` }
  }
}

export async function saveProject(_prevState: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session expired. Sign in again.' }
  const { supabase } = session

  const id = text(formData, '_id')
  const title = text(formData, 'title')
  const slug = text(formData, 'slug')
  if (!title || !slug) return { ok: false, error: 'Title and slug are required.' }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { ok: false, error: 'Slug must use lowercase letters, numbers, and hyphens only.' }
  }

  const status = text(formData, 'status') || 'draft'
  if (status !== 'draft' && status !== 'published' && status !== 'archived') {
    return { ok: false, error: 'Invalid project status.' }
  }

  const displayOrderRaw = formData.get('display_order')
  const displayOrder = displayOrderRaw === null || String(displayOrderRaw).trim() === '' ? 0 : Number(displayOrderRaw)
  if (!Number.isFinite(displayOrder) || !Number.isInteger(displayOrder)) {
    return { ok: false, error: 'Display order must be a whole number.' }
  }

  const thumbnailUrl = text(formData, 'thumbnail_url')
  const coverImageUrl = text(formData, 'cover_image_url')
  const rawGithubUrl = text(formData, 'github_url')
  const rawLiveDemoUrl = text(formData, 'live_demo_url')
  const githubUrl = rawGithubUrl ? normalizeHttpUrl(rawGithubUrl) : null
  const liveDemoUrl = rawLiveDemoUrl ? normalizeHttpUrl(rawLiveDemoUrl) : null

  if (thumbnailUrl && !isSafeHref(thumbnailUrl)) return { ok: false, error: 'Thumbnail URL is invalid.' }
  if (coverImageUrl && !isSafeHref(coverImageUrl)) return { ok: false, error: 'Cover image URL is invalid.' }
  if (githubUrl && !isSafeHttpUrl(githubUrl)) return { ok: false, error: 'GitHub URL must start with http:// or https://.' }
  if (liveDemoUrl && !isSafeHttpUrl(liveDemoUrl)) return { ok: false, error: 'Live demo URL must start with http:// or https://.' }

  const additionalLinksParsed = parseJsonArray(formData, 'additional_links', 'Additional links')
  if (!additionalLinksParsed.ok) return { ok: false, error: additionalLinksParsed.error }
  for (const link of additionalLinksParsed.data) {
    if (!link || typeof link !== 'object' || typeof link.url !== 'string' || !isSafeHttpUrl(link.url.trim())) {
      return { ok: false, error: 'Each additional link must include a valid http(s) URL.' }
    }
  }

  const featuresParsed = parseJsonArray(formData, 'features', 'Features')
  if (!featuresParsed.ok) return { ok: false, error: featuresParsed.error }

  const galleryParsed = parseJsonArray(formData, 'gallery', 'Gallery')
  if (!galleryParsed.ok) return { ok: false, error: galleryParsed.error }

  let previousSlug: string | null = null
  if (id) {
    const { data: existing } = await supabase.from('projects').select('slug').eq('id', id).maybeSingle()
    previousSlug = existing?.slug ?? null
  }

  const isPublished = status === 'published'
  const payload = {
    title,
    slug,
    short_description: text(formData, 'short_description'),
    detailed_description: text(formData, 'detailed_description'),
    category_id: text(formData, 'category_id'),
    thumbnail_url: thumbnailUrl,
    cover_image_url: coverImageUrl,
    development_start_date: text(formData, 'development_start_date'),
    development_end_date: text(formData, 'development_end_date'),
    status,
    project_role: text(formData, 'project_role'),
    github_url: githubUrl,
    live_demo_url: liveDemoUrl,
    additional_links: additionalLinksParsed.data,
    background: text(formData, 'background'),
    problem_statement: text(formData, 'problem_statement'),
    proposed_solution: text(formData, 'proposed_solution'),
    features: featuresParsed.data,
    development_process: text(formData, 'development_process'),
    technical_architecture: text(formData, 'technical_architecture'),
    outcomes: text(formData, 'outcomes'),
    is_featured: formData.get('is_featured') === 'on',
    is_published: isPublished,
    is_visible: isPublished,
    display_order: displayOrder,
    seo_title: text(formData, 'seo_title'),
    seo_description: text(formData, 'seo_description'),
  }

  const result = id
    ? await supabase.from('projects').update(payload).eq('id', id).select('id').single()
    : await supabase.from('projects').insert(payload).select('id').single()
  if (result.error) return { ok: false, error: result.error.message }

  const projectId = result.data.id

  const { error: delTechError } = await supabase.from('project_technologies').delete().eq('project_id', projectId)
  if (delTechError) return { ok: false, error: delTechError.message }

  const technologyIds = formData.getAll('technology_ids').map((value) => String(value)).filter(Boolean)
  if (technologyIds.length > 0) {
    const { error: insTechError } = await supabase
      .from('project_technologies')
      .insert(technologyIds.map((technology_id) => ({ project_id: projectId, technology_id })))
    if (insTechError) return { ok: false, error: insTechError.message }
  }

  const galleryUrls = galleryParsed.data
    .map((item: any) => String(item?.url || item?.image_url || '').trim())
    .filter((url) => url && isSafeHref(url))

  let assetMap = new Map<string, string>()
  if (galleryUrls.length > 0) {
    const { data: matchedAssets } = await supabase
      .from('media_assets')
      .select('id, public_url')
      .in('public_url', galleryUrls)
    assetMap = new Map(
      (matchedAssets ?? [])
        .filter((asset) => typeof asset.public_url === 'string')
        .map((asset) => [asset.public_url as string, asset.id])
    )
  }

  const { error: delImagesError } = await supabase.from('project_images').delete().eq('project_id', projectId)
  if (delImagesError) return { ok: false, error: delImagesError.message }

  const images = galleryParsed.data
    .map((item: any, index: number) => {
      const imageUrl = String(item?.url || item?.image_url || '').trim()
      return {
        project_id: projectId,
        media_asset_id: assetMap.get(imageUrl) ?? null,
        image_url: imageUrl,
        alt_text: String(item?.alt_text || ''),
        display_order: index,
      }
    })
    .filter((item) => item.image_url && isSafeHref(item.image_url))

  if (images.length > 0) {
    const { error: insImagesError } = await supabase.from('project_images').insert(images)
    if (insImagesError) return { ok: false, error: insImagesError.message }
  }

  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath(`/projects/${slug}`)
  if (previousSlug && previousSlug !== slug) {
    revalidatePath(`/projects/${previousSlug}`)
  }
  revalidatePath('/sitemap.xml')
  revalidatePath('/admin/projects')
  revalidatePath('/admin')

  return {
    ok: true,
    message: 'Project saved.',
    redirectTo: !id ? `/admin/projects?id=${projectId}` : undefined,
  }
}

export async function deleteProject(formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session expired. Sign in again.' }
  const { supabase } = session

  const id = text(formData, '_id')
  if (!id) return { ok: false, error: 'Invalid project.' }

  const { data: existing } = await supabase.from('projects').select('slug').eq('id', id).maybeSingle()
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) return { ok: false, error: error.message }

  revalidatePath('/')
  revalidatePath('/projects')
  if (existing?.slug) revalidatePath(`/projects/${existing.slug}`)
  revalidatePath('/sitemap.xml')
  revalidatePath('/admin/projects')
  revalidatePath('/admin')
  return { ok: true, message: 'Project deleted.' }
}

export async function duplicateProject(formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session expired. Sign in again.' }
  const { supabase } = session

  const id = text(formData, '_id')
  if (!id) return { ok: false, error: 'Invalid project.' }

  const { data: project, error } = await supabase.from('projects').select('*').eq('id', id).single()
  if (error || !project) return { ok: false, error: error?.message || 'Project not found.' }

  const duplicate = { ...project }
  delete duplicate.id
  delete duplicate.created_at
  delete duplicate.updated_at
  duplicate.title = `${duplicate.title} Copy`
  duplicate.slug = `${duplicate.slug}-copy-${Date.now().toString(36)}`
  duplicate.status = 'draft'
  duplicate.is_published = false
  duplicate.is_visible = false
  duplicate.is_featured = false

  const { data: inserted, error: insertError } = await supabase.from('projects').insert(duplicate).select('id').single()
  if (insertError || !inserted) return { ok: false, error: insertError?.message || 'Failed to duplicate project.' }

  const [techRel, imagesRel] = await Promise.all([
    supabase.from('project_technologies').select('technology_id').eq('project_id', id),
    supabase.from('project_images').select('media_asset_id, image_url, alt_text, display_order').eq('project_id', id).order('display_order'),
  ])

  if (techRel.data?.length) {
    await supabase
      .from('project_technologies')
      .insert(techRel.data.map((row) => ({ project_id: inserted.id, technology_id: row.technology_id })))
  }
  if (imagesRel.data?.length) {
    await supabase
      .from('project_images')
      .insert(imagesRel.data.map((row) => ({ ...row, project_id: inserted.id })))
  }

  revalidatePath('/admin/projects')
  revalidatePath('/admin')
  return { ok: true, message: 'Project duplicated as draft.' }
}
