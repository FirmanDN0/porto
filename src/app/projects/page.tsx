import type { Metadata } from 'next'
import { getPublicData } from '@/lib/queries/public'
import { PublicHeader } from '@/components/public/PublicHeader'
import { PublicFooter } from '@/components/public/PublicFooter'
import { ProjectCard } from '@/components/public/ProjectCard'

export const metadata: Metadata = { title: 'Projects', description: 'Published portfolio projects.' }

export default async function ProjectsPage() {
  const data = await getPublicData()
  const name = data.profile?.full_name || 'Portfolio'
  return (
    <>
      <PublicHeader logoText={name} />
      <main className="projects-page">
        <header className="page-heading"><p>Archive</p><h1>Projects</h1></header>
        {data.projects.length > 0 ? (
          <div className="project-list">{data.projects.map((project: any) => <ProjectCard key={project.id} project={project} />)}</div>
        ) : (
          <div className="portfolio-empty"><h2>No published projects</h2><p>Published projects will appear here when they are added.</p></div>
        )}
      </main>
      <PublicFooter content={data.settings?.footer_content} copyrightText={data.settings?.copyright_text} socialLinks={data.socialLinks} />
    </>
  )
}
