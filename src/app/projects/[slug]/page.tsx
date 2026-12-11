import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { getPublishedProject, getPublicData } from '@/lib/queries/public'
import { safeHref, safeMediaSrc } from '@/lib/validation'
import { PublicHeader } from '@/components/public/PublicHeader'
import { PublicFooter } from '@/components/public/PublicFooter'

function formatProjectDate(value?: string | null) {
  if (!value) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return value
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date)
}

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

  const features = Array.isArray(project.features)
    ? project.features.filter((item: unknown): item is string => typeof item === 'string' && Boolean(item.trim()))
    : []

  const caseSections: { key: string; title: string; markdown?: string | null; features?: string[] }[] = [
    { key: 'overview', title: 'Overview', markdown: project.detailed_description },
    { key: 'background', title: 'Background', markdown: project.background },
    { key: 'problem', title: 'Problem', markdown: project.problem_statement },
    { key: 'solution', title: 'Solution', markdown: project.proposed_solution },
    { key: 'features', title: 'Features', features },
    { key: 'process', title: 'Process', markdown: project.development_process },
    { key: 'architecture', title: 'Architecture', markdown: project.technical_architecture },
    { key: 'outcomes', title: 'Outcomes', markdown: project.outcomes },
  ].filter((section) => Boolean(section.markdown || (section.features && section.features.length > 0)))

  const hasMeta = Boolean(project.project_role || project.development_start_date || technologies.length > 0)

  return (
    <>
      <PublicHeader
        logoText={name}
        logoUrl={publicData.settings?.website_logo_url}
        navigationConfig={publicData.settings?.navigation_config}
      />
      <main className="project-detail">
        <nav className="project-breadcrumb" aria-label="Breadcrumb">
          <Link className="project-back-link" href="/projects">
            <span aria-hidden="true">←</span> All projects
          </Link>
        </nav>

        <header className="project-detail-header">
          <p className="project-kicker">
            {[category, project.project_role || 'Project', project.status].filter(Boolean).join(' · ')}
          </p>
          <h1>{project.title}</h1>
          {project.short_description && <p className="project-lede">{project.short_description}</p>}
          {(liveDemoUrl || githubUrl || additionalLinks.length > 0) && (
            <div className="project-links">
              {liveDemoUrl && (
                <a className="primary-button" href={liveDemoUrl} target="_blank" rel="noreferrer">
                  Live demo <span aria-hidden="true">↗</span>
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

        {hasMeta && (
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
                  {formatProjectDate(project.development_start_date)}
                  {project.development_end_date ? ` — ${formatProjectDate(project.development_end_date)}` : ' — Present'}
                </p>
              </div>
            )}
            {technologies.length > 0 && (
              <div className="project-meta-tech">
                <span>Stack</span>
                <ul className="tech-tags">
                  {technologies.map((technology: any) => (
                    <li key={technology.id}>{technology.name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {caseSections.length > 0 && (
          <div className="case-sections">
            {caseSections.map((section, index) => (
              <section className="case-section" key={section.key} aria-labelledby={`case-${section.key}`}>
                <div className="case-section-heading">
                  <span className="case-index">{String(index + 1).padStart(2, '0')}</span>
                  <h2 id={`case-${section.key}`}>{section.title}</h2>
                </div>
                <div className="case-section-body">
                  {section.markdown && (
                    <div className="markdown">
                      <ReactMarkdown>{section.markdown}</ReactMarkdown>
                    </div>
                  )}
                  {section.features && (
                    <ul className="feature-list">
                      {section.features.map((feature, idx) => (
                        <li key={idx}>{feature}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>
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
