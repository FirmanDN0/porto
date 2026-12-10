import { Suspense } from 'react'
import Link from 'next/link'
import { io } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/require-admin'

export const instant = false

async function AdminOverviewContent() {
  await io()
  await requireAdmin()
  const supabase = await createClient()

  const counts = {
    projects: 0, published: 0, drafts: 0, featured: 0, skills: 0, education: 0, experiences: 0, certifications: 0, unread: 0,
  }

  if (supabase) {
    const [projects, published, drafts, featured, skills, education, experiences, certifications, unread] = await Promise.all([
      supabase.from('projects').select('id', { count: 'exact', head: true }),
      supabase.from('projects').select('id', { count: 'exact', head: true }).eq('is_published', true),
      supabase.from('projects').select('id', { count: 'exact', head: true }).eq('is_published', false),
      supabase.from('projects').select('id', { count: 'exact', head: true }).eq('is_featured', true),
      supabase.from('skills').select('id', { count: 'exact', head: true }),
      supabase.from('education').select('id', { count: 'exact', head: true }),
      supabase.from('experiences').select('id', { count: 'exact', head: true }),
      supabase.from('certifications').select('id', { count: 'exact', head: true }),
      supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('is_read', false).eq('is_archived', false),
    ])
    counts.projects = projects.count ?? 0
    counts.published = published.count ?? 0
    counts.drafts = drafts.count ?? 0
    counts.featured = featured.count ?? 0
    counts.skills = skills.count ?? 0
    counts.education = education.count ?? 0
    counts.experiences = experiences.count ?? 0
    counts.certifications = certifications.count ?? 0
    counts.unread = unread.count ?? 0
  }

  const stats = [
    ['Projects', counts.projects], ['Published', counts.published], ['Drafts', counts.drafts], ['Featured', counts.featured],
    ['Skills', counts.skills], ['Education', counts.education], ['Experiences', counts.experiences], ['Certifications', counts.certifications],
  ]

  return (
    <>
      <header className="admin-header"><div><p>Dashboard</p><h1>Overview</h1></div><Link className="admin-action" href="/admin/projects">Create project</Link></header>
      <section className="admin-grid" aria-label="Portfolio totals">
        {stats.map(([label, value]) => <article className="admin-stat" key={label as string}><span>{label}</span><strong>{value}</strong></article>)}
        <article className="admin-stat"><span>Unread messages</span><strong>{counts.unread}</strong></article>
      </section>
      <section className="admin-panel">
        <div className="admin-panel-header"><strong>Quick actions</strong></div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, padding: 18 }}>
          <Link className="admin-button" href="/admin/profile">Edit profile</Link>
          <Link className="admin-button" href="/admin/media">Upload media</Link>
          <Link className="admin-button" href="/admin/messages">Review messages</Link>
          <Link className="admin-button" href="/admin/settings">Website settings</Link>
        </div>
      </section>
    </>
  )
}

export default function AdminOverview() {
  return (
    <Suspense fallback={<div className="admin-empty">Loading overview...</div>}>
      <AdminOverviewContent />
    </Suspense>
  )
}
