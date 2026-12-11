import Link from 'next/link'
import { safeHref, safeMediaSrc } from '@/lib/validation'

export function ProjectCard({ project, categoryName }: { project: any; categoryName?: string | null }) {
  const thumbnail = safeMediaSrc(project.thumbnail_url)
  const liveDemoUrl = safeHref(project.live_demo_url)
  const githubUrl = safeHref(project.github_url)

  return (
    <article className="project-row">
      {thumbnail ? (
        <img src={thumbnail} alt={`${project.title} thumbnail`} className="project-thumbnail" />
      ) : (
        <div className="project-placeholder" aria-label="Project image pending">
          <span>{project.title?.slice(0, 1) || 'P'}</span>
        </div>
      )}
      <div className="project-row-copy">
        <p className="project-meta">
          {categoryName ? `${categoryName} · ` : ''}
          {project.project_role || 'Selected project'}
          {project.is_featured ? ' · Featured' : ''}
        </p>
        <h3>{project.title}</h3>
        {project.short_description && <p>{project.short_description}</p>}
        <div className="project-row-actions">
          <Link href={`/projects/${project.slug}`}>
            View project <span aria-hidden="true">→</span>
          </Link>
          {liveDemoUrl && (
            <a href={liveDemoUrl} target="_blank" rel="noreferrer">
              Live demo <span aria-hidden="true">↗</span>
            </a>
          )}
          {githubUrl && (
            <a href={githubUrl} target="_blank" rel="noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
