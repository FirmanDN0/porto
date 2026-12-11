import { Suspense } from 'react'
import Link from 'next/link'
import { requireAdmin } from '@/lib/auth/require-admin'
import { createClient } from '@/lib/supabase/server'
import { saveProject, deleteProject, duplicateProject } from '@/lib/actions/projects-admin'
import { AdminForm } from '@/components/admin/AdminForm'
import { ActionButton } from '@/components/admin/ActionButton'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { MediaUrlInput } from '@/components/admin/MediaUrlInput'
import { RepeatableList, AdditionalLinks, GalleryField } from '@/components/admin/StructuredFields'

export const instant = false

async function ProjectsAdminContent({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requireAdmin()
  const { id: editId } = await searchParams
  const supabase = await createClient()
  if (!supabase) return <div className="admin-empty">Supabase is not configured.</div>

  const [projectsResult, categoriesResult, technologiesResult, mediaResult] = await Promise.all([
    supabase.from('projects').select('*').order('display_order').order('updated_at', { ascending: false }),
    supabase.from('project_categories').select('*').order('display_order'),
    supabase.from('technologies').select('*').order('name'),
    supabase.from('media_assets').select('id,name,original_name,public_url,mime_type').order('created_at', { ascending: false }).limit(200),
  ])
  const projects = projectsResult.data ?? []
  const categories = categoriesResult.data ?? []
  const technologies = technologiesResult.data ?? []
  const mediaAssets = mediaResult.data ?? []
  const project = editId ? projects.find((item) => item.id === editId) ?? null : null

  let selectedTechnologyIds: string[] = []
  let gallery: any[] = []
  if (project) {
    const [relations, images] = await Promise.all([
      supabase.from('project_technologies').select('technology_id').eq('project_id', project.id),
      supabase.from('project_images').select('*').eq('project_id', project.id).order('display_order'),
    ])
    selectedTechnologyIds = relations.data?.map((item) => item.technology_id) ?? []
    gallery = images.data?.map((item) => ({ url: item.image_url, alt_text: item.alt_text })) ?? []
  }

  const value = (name: string, fallback = '') => {
    if (!project) return fallback
    const result = project[name]
    if (result === null || result === undefined) return fallback
    if (typeof result === 'object') return JSON.stringify(result)
    return String(result)
  }

  const formKey = project?.id ?? 'new'

  return (
    <>
      <header className="admin-header">
        <div>
          <p>Administration</p>
          <h1>Projects</h1>
        </div>
        <Link className="admin-action" href="/admin/projects">
          New project
        </Link>
      </header>

      <section className="admin-panel">
        <div className="admin-panel-header">
          <strong>{project ? 'Edit project' : 'Create project'}</strong>
          {project && (
            <Link className="admin-button" href={`/admin/projects/preview/${project.id}`}>
              Preview
            </Link>
          )}
        </div>
        <AdminForm key={formKey} className="admin-form" action={saveProject} style={{ padding: 18 }}>
          {project && <input type="hidden" name="_id" value={project.id} />}
          <label>
            Title
            <input name="title" required defaultValue={value('title')} />
          </label>
          <label>
            Slug
            <input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={value('slug')} />
          </label>
          <label className="full">
            Short description
            <textarea name="short_description" defaultValue={value('short_description')} />
          </label>
          <label>
            Category
            <select name="category_id" defaultValue={value('category_id')}>
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select name="status" defaultValue={value('status', 'draft')}>
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published (public)</option>
              <option value="archived">Archived (hidden)</option>
            </select>
          </label>
          <MediaUrlInput name="thumbnail_url" label="Thumbnail URL" defaultValue={value('thumbnail_url')} assets={mediaAssets} />
          <MediaUrlInput name="cover_image_url" label="Cover image URL" defaultValue={value('cover_image_url')} assets={mediaAssets} />
          <label>
            Project role
            <input name="project_role" defaultValue={value('project_role')} />
          </label>
          <label>
            Display order
            <input name="display_order" type="number" defaultValue={value('display_order', '0')} />
          </label>
          <label>
            Start date
            <input name="development_start_date" type="date" defaultValue={value('development_start_date')} />
          </label>
          <label>
            End date
            <input name="development_end_date" type="date" defaultValue={value('development_end_date')} />
          </label>
          <label>
            GitHub URL
            <input name="github_url" type="text" placeholder="https://github.com/..." defaultValue={value('github_url')} />
          </label>
          <label>
            Live demo URL
            <input name="live_demo_url" type="text" placeholder="https://example.com" defaultValue={value('live_demo_url')} />
          </label>
          <label className="full">
            Detailed description
            <textarea name="detailed_description" defaultValue={value('detailed_description')} />
          </label>
          <label className="full">
            Background
            <textarea name="background" defaultValue={value('background')} />
          </label>
          <label className="full">
            Problem statement
            <textarea name="problem_statement" defaultValue={value('problem_statement')} />
          </label>
          <label className="full">
            Proposed solution
            <textarea name="proposed_solution" defaultValue={value('proposed_solution')} />
          </label>
          <RepeatableList
            key={`features-${formKey}`}
            name="features"
            label="Features"
            values={project?.features?.filter((item: unknown): item is string => typeof item === 'string') ?? []}
          />
          <label className="full">
            Development process
            <textarea name="development_process" defaultValue={value('development_process')} />
          </label>
          <label className="full">
            Technical architecture
            <textarea name="technical_architecture" defaultValue={value('technical_architecture')} />
          </label>
          <label className="full">
            Outcomes
            <textarea name="outcomes" defaultValue={value('outcomes')} />
          </label>
          <AdditionalLinks
            key={`links-${formKey}`}
            name="additional_links"
            values={Array.isArray(project?.additional_links) ? project.additional_links : []}
          />
          <GalleryField key={`gallery-${formKey}`} name="gallery" values={gallery} assets={mediaAssets} />
          <label className="full">
            SEO title
            <input name="seo_title" defaultValue={value('seo_title')} />
          </label>
          <label className="full">
            SEO description
            <textarea name="seo_description" defaultValue={value('seo_description')} />
          </label>
          <fieldset className="full admin-fieldset">
            <legend>Technologies</legend>
            <div className="admin-checkbox-grid">
              {technologies.map((technology) => (
                <label key={technology.id} className="admin-checkbox-label">
                  <input
                    type="checkbox"
                    name="technology_ids"
                    value={technology.id}
                    defaultChecked={selectedTechnologyIds.includes(technology.id)}
                  />
                  <span>{technology.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="admin-checkbox-label">
            <input type="checkbox" name="is_featured" defaultChecked={Boolean(project?.is_featured)} />
            <span>Featured project</span>
          </label>
          <div className="admin-form-actions">
            <button className="admin-button primary" type="submit">
              Save project
            </button>
          </div>
        </AdminForm>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-header">
          <strong>All projects</strong>
          <span>{projects.length}</span>
        </div>
        {projects.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>
                    <span className="status-pill">{item.status}</span>
                  </td>
                  <td>{item.is_featured ? 'Yes' : 'No'}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                      <Link className="admin-button" href={`/admin/projects?id=${item.id}`}>
                        Edit
                      </Link>
                      {item.is_published && item.is_visible && (
                        <Link className="admin-button" href={`/projects/${item.slug}`} target="_blank">
                          Public view
                        </Link>
                      )}
                      <Link className="admin-button" href={`/admin/projects/preview/${item.id}`}>
                        Preview
                      </Link>
                      <ActionButton action={duplicateProject} fields={{ _id: item.id }} label="Duplicate" />
                      <ConfirmDelete action={deleteProject} moduleKey="projects" id={item.id} label={item.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="admin-empty">No projects yet.</div>
        )}
      </section>
    </>
  )
}

export default function ProjectsAdmin({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  return (
    <Suspense fallback={<div className="admin-empty">Loading projects...</div>}>
      <ProjectsAdminContent searchParams={searchParams} />
    </Suspense>
  )
}
