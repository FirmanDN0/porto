import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { getPublishedProject, getPublicData } from '@/lib/queries/public'
import { safeHref, safeMediaSrc } from '@/lib/validation'
import { PublicHeader } from '@/components/public/PublicHeader'
import { PublicFooter } from '@/components/public/PublicFooter'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const result = await getPublishedProject(slug)
  if (!result) return { title: 'Project not found', robots: { index: false, follow: false } }
  const project = result.project
  const ogImage = safeMediaSrc(project.cover_image_url) || safeMediaSrc(project.thumbnail_url)
  return {
    title: project.seo_title || project.title,
    description: project.seo_description || project.short_description || undefined,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: project.seo_title || project.title,
      description: project.seo_description || project.short_description || undefined,
      images: ogImage ? [ogImage] : [],
    },
  }
}

async function ProjectDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [result, publicData] = await Promise.all([getPublishedProject(slug), getPublicData()])
  if (!result) notFound()

  const { project, images, technologies } = result
  const name = publicData.profile?.full_name || 'Portfolio'
  const category = project.category_id
    ? publicData.categories.find((c: any) => c.id === project.category_id)?.name ?? null
    : null

  const liveDemoUrl = safeHref(project.live_demo_url)
  const githubUrl = safeHref(project.github_url)
  const coverImageUrl = safeMediaSrc(project.cover_image_url)
  const additionalLinks = Array.isArray(project.additional_links)
    ? project.additional_links
        .map((item: any) => ({ label: String(item?.label || '').trim(), url: safeHref(item?.url) }))
        .filter((item: { label: string; url: string | null }): item is { label: string; url: string } => Boolean(item.label && item.url))
    : []

  return (
    <>
      <PublicHeader
        logoText={name}
        logoUrl={publicData.settings?.website_logo_url}
        navigationConfig={publicData.settings?.navigation_config}
      />
      <main className="project-detail">
        <header className="project-detail-header">
          <p>
            {category ? `${category} · ` : ''}
            {project.project_role || 'Project'}
            {project.status ? ` · ${project.status}` : ''}
          </p>
          <h1>{project.title}</h1>
          {project.short_description && <p className="project-lede">{project.short_description}</p>}
          {(liveDemoUrl || githubUrl || additionalLinks.length > 0) && (
            <div className="project-links">
              {liveDemoUrl && (
                <a className="primary-button" href={liveDemoUrl} target="_blank" rel="noreferrer">
                  View live project
                </a>
              )}
              {githubUrl && (
                <a className="secondary-button" href={githubUrl} target="_blank" rel="noreferrer">
                  GitHub repository
                </a>
              )}
              {additionalLinks.map((link: { label: string; url: string }, index: number) => (
                <a className="secondary-button" key={`${link.url}-${index}`} href={link.url} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </header>

        {coverImageUrl ? (
          <img className="project-cover" src={coverImageUrl} alt={`${project.title} project cover`} />
        ) : (
          <div className="project-cover-placeholder">
            <span>{project.title.slice(0, 1)}</span>
          </div>
        )}

        <div className="project-meta-grid">
          {project.project_role && (
            <div>
              <span>Role</span>
              <p>{project.project_role}</p>
            </div>
          )}
          {project.development_start_date && (
            <div>
              <span>Timeline</span>
              <p>
                {project.development_start_date}
                {project.development_end_date ? ` — ${project.development_end_date}` : ' — Present'}
              </p>
            </div>
          )}
          {technologies.length > 0 && (
            <div>
              <span>Technology</span>
              <p>{technologies.map((technology: any) => technology.name).join(', ')}</p>
            </div>
          )}
        </div>

        {project.detailed_description && (
          <section className="case-section">
            <h2>Overview</h2>
            <div className="markdown">
              <ReactMarkdown>{project.detailed_description}</ReactMarkdown>
            </div>
          </section>
        )}
        {project.background && (
          <section className="case-section">
            <h2>Background</h2>
            <div className="markdown">
              <ReactMarkdown>{project.background}</ReactMarkdown>
            </div>
          </section>
        )}
        {project.problem_statement && (
          <section className="case-section">
            <h2>Problem</h2>
            <div className="markdown">
              <ReactMarkdown>{project.problem_statement}</ReactMarkdown>
            </div>
          </section>
        )}
        {project.proposed_solution && (
          <section className="case-section">
            <h2>Solution</h2>
            <div className="markdown">
              <ReactMarkdown>{project.proposed_solution}</ReactMarkdown>
            </div>
          </section>
        )}
        {Array.isArray(project.features) && project.features.length > 0 && (
          <section className="case-section">
            <h2>Features</h2>
            <ul className="feature-list">
              {project.features.map((feature: string, index: number) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
          </section>
        )}
        {project.development_process && (
          <section className="case-section">
            <h2>Process</h2>
            <div className="markdown">
              <ReactMarkdown>{project.development_process}</ReactMarkdown>
            </div>
          </section>
        )}
        {project.technical_architecture && (
          <section className="case-section">
            <h2>Architecture</h2>
            <div className="markdown">
              <ReactMarkdown>{project.technical_architecture}</ReactMarkdown>
            </div>
          </section>
        )}
        {project.outcomes && (
          <section className="case-section">
            <h2>Outcomes</h2>
            <div className="markdown">
              <ReactMarkdown>{project.outcomes}</ReactMarkdown>
            </div>
          </section>
        )}

        {images.length > 0 && (
          <section className="gallery" aria-label="Project gallery">
            {images
              .map((image: any) => ({ ...image, safeUrl: safeMediaSrc(image.image_url) }))
              .filter((image: any) => Boolean(image.safeUrl))
              .map((image: any) => (
                <figure key={image.id}>
                  <img src={image.safeUrl} alt={image.alt_text || ''} />
                </figure>
              ))}
          </section>
        )}
      </main>
      <PublicFooter
        content={publicData.settings?.footer_content}
        copyrightText={publicData.settings?.copyright_text}
        socialLinks={publicData.socialLinks}
      />
    </>
  )
}

export default function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<main className="portfolio-empty" aria-busy="true"><p>Loading...</p></main>}>
      <ProjectDetailContent params={params} />
    </Suspense>
  )
}
