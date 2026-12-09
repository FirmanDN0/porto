import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { getPublishedProject, getPublicData } from '@/lib/queries/public'
import { PublicHeader } from '@/components/public/PublicHeader'
import { PublicFooter } from '@/components/public/PublicFooter'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const result = await getPublishedProject(slug)
  if (!result) return { title: 'Project not found', robots: { index: false, follow: false } }
  const project = result.project
  return {
    title: project.seo_title || project.title,
    description: project.seo_description || project.short_description || undefined,
    openGraph: { title: project.seo_title || project.title, description: project.seo_description || project.short_description || undefined, images: project.cover_image_url ? [project.cover_image_url] : project.thumbnail_url ? [project.thumbnail_url] : [] },
  }
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [result, publicData] = await Promise.all([getPublishedProject(slug), getPublicData()])
  if (!result) notFound()

  const { project, images, technologies } = result
  const name = publicData.profile?.full_name || 'Portfolio'

  return (
    <>
      <PublicHeader logoText={name} />
      <main className="project-detail">
        <header className="project-detail-header">
          <p>{project.project_role || 'Project'}{project.status ? ` · ${project.status}` : ''}</p>
          <h1>{project.title}</h1>
          {project.short_description && <p className="project-lede">{project.short_description}</p>}
          <div className="project-links">
            {project.live_demo_url && <a className="primary-button" href={project.live_demo_url} target="_blank" rel="noreferrer">View live project</a>}
            {project.github_url && <a className="secondary-button" href={project.github_url} target="_blank" rel="noreferrer">GitHub repository</a>}
          </div>
        </header>

        {project.cover_image_url ? <img className="project-cover" src={project.cover_image_url} alt={`${project.title} project cover`} /> : <div className="project-cover-placeholder"><span>{project.title.slice(0, 1)}</span></div>}

        <div className="project-meta-grid">
          {project.project_role && <div><span>Role</span><p>{project.project_role}</p></div>}
          {project.development_start_date && <div><span>Timeline</span><p>{project.development_start_date}{project.development_end_date ? ` — ${project.development_end_date}` : ' — Present'}</p></div>}
          {technologies.length > 0 && <div><span>Technology</span><p>{technologies.map((technology: any) => technology.name).join(', ')}</p></div>}
        </div>

        {project.detailed_description && <section className="case-section"><h2>Overview</h2><div className="markdown"><ReactMarkdown>{project.detailed_description}</ReactMarkdown></div></section>}
        {project.background && <section className="case-section"><h2>Background</h2><div className="markdown"><ReactMarkdown>{project.background}</ReactMarkdown></div></section>}
        {project.problem_statement && <section className="case-section"><h2>Problem</h2><div className="markdown"><ReactMarkdown>{project.problem_statement}</ReactMarkdown></div></section>}
        {project.proposed_solution && <section className="case-section"><h2>Solution</h2><div className="markdown"><ReactMarkdown>{project.proposed_solution}</ReactMarkdown></div></section>}
        {project.features?.length > 0 && <section className="case-section"><h2>Features</h2><ul className="feature-list">{project.features.map((feature: string, index: number) => <li key={index}>{feature}</li>)}</ul></section>}
        {project.development_process && <section className="case-section"><h2>Process</h2><div className="markdown"><ReactMarkdown>{project.development_process}</ReactMarkdown></div></section>}
        {project.technical_architecture && <section className="case-section"><h2>Architecture</h2><div className="markdown"><ReactMarkdown>{project.technical_architecture}</ReactMarkdown></div></section>}
        {project.outcomes && <section className="case-section"><h2>Outcomes</h2><div className="markdown"><ReactMarkdown>{project.outcomes}</ReactMarkdown></div></section>}

        {images.length > 0 && (
          <section className="gallery" aria-label="Project gallery">
            {images.map((image: any) => <figure key={image.id}><img src={image.image_url} alt={image.alt_text || ''} /></figure>)}
          </section>
        )}
      </main>
      <PublicFooter content={publicData.settings?.footer_content} copyrightText={publicData.settings?.copyright_text} socialLinks={publicData.socialLinks} />
    </>
  )
}
