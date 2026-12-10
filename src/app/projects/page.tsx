import { Suspense } from 'react'
import type { Metadata } from 'next'
import { getPublicData } from '@/lib/queries/public'
import { PublicHeader } from '@/components/public/PublicHeader'
import { PublicFooter } from '@/components/public/PublicFooter'
import { ProjectCard } from '@/components/public/ProjectCard'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Published portfolio projects.',
  alternates: { canonical: '/projects' },
}

async function ProjectsContent() {
  const data = await getPublicData()
  const name = data.profile?.full_name || 'Portfolio'
  const categoryMap = new Map<string, string>(
    data.categories.map((category: any) => [category.id as string, category.name as string])
  )

  return (
    <>
      <PublicHeader
        logoText={name}
        logoUrl={data.settings?.website_logo_url}
        navigationConfig={data.settings?.navigation_config}
      />
      <main className="projects-page">
        <header className="page-heading">
          <p>Archive</p>
          <h1>Projects</h1>
        </header>
        {data.projects.length > 0 ? (
          <div className="project-list">
            {data.projects.map((project: any) => (
              <ProjectCard
                key={project.id}
                project={project}
                categoryName={project.category_id ? categoryMap.get(project.category_id) : null}
              />
            ))}
          </div>
        ) : (
          <div className="portfolio-empty">
            <h2>No published projects</h2>
            <p>Published projects will appear here when they are added.</p>
          </div>
        )}
      </main>
      <PublicFooter
        content={data.settings?.footer_content}
        copyrightText={data.settings?.copyright_text}
        socialLinks={data.socialLinks}
      />
    </>
  )
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<main className="portfolio-empty" aria-busy="true"><p>Loading...</p></main>}>
      <ProjectsContent />
    </Suspense>
  )
}
