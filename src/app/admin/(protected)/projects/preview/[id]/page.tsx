import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { requireAdmin } from '@/lib/auth/require-admin'
import { createClient } from '@/lib/supabase/server'
import { safeMediaSrc } from '@/lib/validation'

export const instant = false

export const metadata: Metadata = { robots: { index: false, follow: false } }

async function ProjectPreviewContent({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  const supabase = await createClient()
  if (!supabase) notFound()

  const { data: project } = await supabase.from('projects').select('*').eq('id', id).maybeSingle()
  if (!project) notFound()
  const { data: images } = await supabase.from('project_images').select('*').eq('project_id', id).order('display_order')
  const coverUrl = safeMediaSrc(project.cover_image_url)

  return (
    <>
      <header className="admin-header"><div><p>Administrator preview</p><h1>{project.title}</h1></div></header>
      <section className="admin-panel" style={{ padding: 28 }}>
        {coverUrl ? <img src={coverUrl} alt={`${project.title} preview`} style={{ width: '100%', maxHeight: 520, objectFit: 'cover' }} /> : <div style={{ height: 220, background: '#e8b84a', display: 'grid', placeItems: 'center', fontFamily: 'Georgia, serif', fontSize: 72 }}>{project.title.slice(0, 1)}</div>}
        <p>{project.short_description}</p>
        {project.detailed_description && <div className="markdown"><ReactMarkdown>{project.detailed_description}</ReactMarkdown></div>}
        {project.features?.length > 0 && <ul>{project.features.map((feature: string, index: number) => <li key={index}>{feature}</li>)}</ul>}
        {(images?.length ?? 0) > 0 && <div className="gallery">{images?.map((image) => ({ ...image, safeUrl: safeMediaSrc(image.image_url) })).filter((image) => Boolean(image.safeUrl)).map((image) => <figure key={image.id}><img src={image.safeUrl as string} alt={image.alt_text || ''} /></figure>)}</div>}
      </section>
    </>
  )
}

export default function ProjectPreview({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="admin-empty">Loading preview...</div>}>
      <ProjectPreviewContent params={params} />
    </Suspense>
  )
}
