import Link from 'next/link'
import { Suspense } from 'react'
import { requireAdmin } from '@/lib/auth/require-admin'

export const instant = false

const links = [
  ['Overview', '/admin'],
  ['Profile', '/admin/profile'],
  ['Projects', '/admin/projects'],
  ['Categories', '/admin/categories'],
  ['Technologies', '/admin/technologies'],
  ['Skills', '/admin/skills'],
  ['Skill categories', '/admin/skill-categories'],
  ['Education', '/admin/education'],
  ['Experience', '/admin/experience'],
  ['Certifications', '/admin/certifications'],
  ['Messages', '/admin/messages'],
  ['Media', '/admin/media'],
  ['Social links', '/admin/social-links'],
  ['Settings', '/admin/settings'],
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">CMS</div>
        <nav className="admin-nav" aria-label="Administrator navigation">
          {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <form action="/api/auth/logout" method="post"><button className="admin-logout" type="submit">Log out</button></form>
      </aside>
      <main className="admin-main"><Suspense fallback={<div className="admin-empty">Loading dashboard...</div>}>{children}</Suspense></main>
    </div>
  )
}
