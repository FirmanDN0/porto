import Link from 'next/link'

export function ProjectCard({ project }: { project: any }) {
  return (
    <article className="project-row">
      {project.thumbnail_url ? (
        <img src={project.thumbnail_url} alt="" className="project-thumbnail" />
      ) : (
        <div className="project-placeholder" aria-label="Project image pending"><span>{project.title?.slice(0, 1) || 'P'}</span></div>
      )}
      <div className="project-row-copy">
        <p className="project-meta">{project.project_role || 'Selected project'}{project.is_featured ? ' · Featured' : ''}</p>
        <h3>{project.title}</h3>
        {project.short_description && <p>{project.short_description}</p>}
        <Link href={`/projects/${project.slug}`}>View project <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  )
}
