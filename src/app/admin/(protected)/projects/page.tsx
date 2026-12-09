import Link from 'next/link'
import { requireAdmin } from '@/lib/auth/require-admin'
import { createClient } from '@/lib/supabase/server'
import { saveProject, deleteProject, duplicateProject } from '@/lib/actions/projects-admin'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { RepeatableList, AdditionalLinks } from '@/components/admin/StructuredFields'

export default async function ProjectsAdmin({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requireAdmin()
  const { id: editId } = await searchParams
  const supabase = await createClient()
  if (!supabase) return <div className="admin-empty">Supabase is not configured.</div>

  const [projectsResult, categoriesResult, technologiesResult] = await Promise.all([
    supabase.from('projects').select('*').order('display_order').order('updated_at', { ascending: false }),
    supabase.from('project_categories').select('*').order('display_order'),
    supabase.from('technologies').select('*').order('name'),
  ])
  const projects = projectsResult.data ?? []
  const categories = categoriesResult.data ?? []
  const technologies = technologiesResult.data ?? []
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

  return (
    <>
      <header className="admin-header"><div><p>Administration</p><h1>Projects</h1></div><Link className="admin-action" href="/admin/projects">New project</Link></header>

      <section className="admin-panel">
        <div className="admin-panel-header"><strong>{project ? 'Edit project' : 'Create project'}</strong>{project && <Link className="admin-button" href={`/admin/projects/preview/${project.id}`}>Preview</Link>}</div>
        <form className="admin-form" action={saveProject} style={{ padding: 18 }}>
          {project && <input type="hidden" name="_id" value={project.id} />}
          <label>Title<input name="title" required defaultValue={value('title')} /></label>
          <label>Slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={value('slug')} /></label>
          <label className="full">Short description<textarea name="short_description" defaultValue={value('short_description')} /></label>
          <label>Category<select name="category_id" defaultValue={value('category_id')}><option value="">No category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label>Status<select name="status" defaultValue={value('status', 'draft')}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
          <label>Thumbnail URL<input name="thumbnail_url" type="url" defaultValue={value('thumbnail_url')} /></label>
          <label>Cover image URL<input name="cover_image_url" type="url" defaultValue={value('cover_image_url')} /></label>
          <label>Project role<input name="project_role" defaultValue={value('project_role')} /></label>
          <label>Display order<input name="display_order" type="number" defaultValue={value('display_order', '0')} /></label>
          <label>Start date<input name="development_start_date" type="date" defaultValue={value('development_start_date')} /></label>
          <label>End date<input name="development_end_date" type="date" defaultValue={value('development_end_date')} /></label>
          <label>GitHub URL<input name="github_url" type="url" defaultValue={value('github_url')} /></label>
          <label>Live demo URL<input name="live_demo_url" type="url" defaultValue={value('live_demo_url')} /></label>
          <label className="full">Detailed description<textarea name="detailed_description" defaultValue={value('detailed_description')} /></label>
          <label className="full">Background<textarea name="background" defaultValue={value('background')} /></label>
          <label className="full">Problem statement<textarea name="problem_statement" defaultValue={value('problem_statement')} /></label>
          <label className="full">Proposed solution<textarea name="proposed_solution" defaultValue={value('proposed_solution')} /></label>
          <RepeatableList name="features" label="Features" values={project?.features?.filter((item: unknown): item is string => typeof item === 'string') ?? []} />
          <label className="full">Development process<textarea name="development_process" defaultValue={value('development_process')} /></label>
          <label className="full">Technical architecture<textarea name="technical_architecture" defaultValue={value('technical_architecture')} /></label>
          <label className="full">Outcomes<textarea name="outcomes" defaultValue={value('outcomes')} /></label>
          <AdditionalLinks name="additional_links" values={Array.isArray(project?.additional_links) ? project.additional_links : []} />
          <label className="full">Gallery (JSON array of url and alt_text)<textarea name="gallery" defaultValue={JSON.stringify(gallery)} /></label>
          <label className="full">SEO title<input name="seo_title" defaultValue={value('seo_title')} /></label>
          <label className="full">SEO description<textarea name="seo_description" defaultValue={value('seo_description')} /></label>
          <label className="full">Technologies
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
              {technologies.map((technology) => <label key={technology.id} style={{ fontWeight: 400 }}><input type="checkbox" name="technology_ids" value={technology.id} defaultChecked={selectedTechnologyIds.includes(technology.id)} /> {technology.name}</label>)}
            </div>
          </label>
          <label><input type="checkbox" name="is_featured" defaultChecked={Boolean(project?.is_featured)} /> Featured project</label>
          <label><input type="checkbox" name="is_visible" defaultChecked={project ? Boolean(project.is_visible) : true} /> Visible publicly</label>
          <div className="admin-form-actions"><button className="admin-button primary" type="submit">Save project</button></div>
        </form>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-header"><strong>All projects</strong><span>{projects.length}</span></div>
        {projects.length > 0 ? (
          <table className="admin-table"><thead><tr><th>Title</th><th>Status</th><th>Featured</th><th>Actions</th></tr></thead><tbody>{projects.map((item) => (
            <tr key={item.id}><td>{item.title}</td><td><span className="status-pill">{item.status}</span></td><td>{item.is_featured ? 'Yes' : 'No'}</td><td><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}><Link className="admin-button" href={`/admin/projects?id=${item.id}`}>Edit</Link>{item.is_published && <Link className="admin-button" href={`/projects/${item.slug}`} target="_blank">Public view</Link>}<Link className="admin-button" href={`/admin/projects/preview/${item.id}`}>Preview</Link><form action={duplicateProject}><input type="hidden" name="_id" value={item.id} /><button className="admin-button" type="submit">Duplicate</button></form><ConfirmDelete action={deleteProject} moduleKey="projects" id={item.id} label={item.title} /></div></td></tr>
          ))}</tbody></table>
        ) : <div className="admin-empty">No projects yet.</div>}
      </section>
    </>
  )
}
