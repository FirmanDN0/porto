import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPublicData } from '@/lib/queries/public'
import { safeHref, safeMediaSrc } from '@/lib/validation'
import { PublicHeader } from '@/components/public/PublicHeader'
import { PublicFooter } from '@/components/public/PublicFooter'
import { ProjectCard } from '@/components/public/ProjectCard'
import { ContactForm } from '@/components/public/ContactForm'

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublicData()
  const title = data.settings?.default_seo_title || data.settings?.website_title || data.profile?.full_name || 'Portfolio'
  const description = data.settings?.default_seo_description || data.settings?.website_description || data.profile?.short_introduction || 'Professional portfolio'
  const ogImage = safeMediaSrc(data.settings?.open_graph_image_url)
  const favicon = safeMediaSrc(data.settings?.favicon_url)

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/' },
    icons: favicon ? { icon: favicon } : undefined,
    openGraph: {
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
  }
}

const defaultSectionOrder = ['hero', 'projects', 'about', 'skills', 'education', 'experience', 'certifications', 'contact']

function getSectionMeta(sections: any[], key: string, fallbackTitle: string) {
  const section = sections.find((item) => item.section_key === key)
  return {
    visible: section ? Boolean(section.is_visible) : true,
    title: section?.title?.trim() || fallbackTitle,
    order: typeof section?.display_order === 'number' ? section.display_order : (defaultSectionOrder.indexOf(key) + 1) * 10,
  }
}

function formatSingleDate(value?: string | null) {
  if (!value) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return value
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date)
}

function formatDateRange(start?: string | null, end?: string | null, isCurrent?: boolean) {
  if (!start && !end && !isCurrent) return null
  const startLabel = formatSingleDate(start)
  const endLabel = isCurrent ? 'Present' : formatSingleDate(end)
  if (startLabel && endLabel) return `${startLabel} — ${endLabel}`
  return startLabel || endLabel || null
}

async function HomeContent() {
  const data = await getPublicData()
  const profile = data.profile
  const settings = data.settings
  const name = profile?.full_name || 'Portfolio'
  const categoryMap = new Map<string, string>(
    data.categories.map((category: any) => [category.id as string, category.name as string])
  )

  const profileImage = safeMediaSrc(profile?.profile_image_url)
  const primaryCtaUrl = safeHref(profile?.primary_cta_url)
  const secondaryCtaUrl = safeHref(profile?.secondary_cta_url)
  const cvUrl = safeHref(profile?.cv_url)

  const hasAnyContent = Boolean(
    profile ||
      data.projects.length > 0 ||
      data.skills.length > 0 ||
      data.education.length > 0 ||
      data.experiences.length > 0 ||
      data.certifications.length > 0
  )

  const heroMeta = getSectionMeta(data.sections, 'hero', 'Hero')
  const projectsMeta = getSectionMeta(data.sections, 'projects', 'Projects')
  const aboutMeta = getSectionMeta(data.sections, 'about', 'About')
  const skillsMeta = getSectionMeta(data.sections, 'skills', 'Skills')
  const educationMeta = getSectionMeta(data.sections, 'education', 'Education')
  const experienceMeta = getSectionMeta(data.sections, 'experience', 'Experience')
  const certificationsMeta = getSectionMeta(data.sections, 'certifications', 'Certifications')
  const contactMeta = getSectionMeta(data.sections, 'contact', 'Contact')
  const footerMeta = getSectionMeta(data.sections, 'footer', 'Footer')

  const orderedSections: { key: string; order: number; node: React.ReactNode }[] = []

  if (heroMeta.visible && profile) {
    orderedSections.push({
      key: 'hero',
      order: heroMeta.order,
      node: (
        <section className="hero" aria-labelledby="hero-title" key="hero">
          <div className="hero-byline" data-enter>
            {profileImage && (
              <img className="hero-avatar" src={profileImage} alt={`${name} avatar`} />
            )}
            <div className="hero-byline-text">
              {profile.professional_title && <p className="hero-kicker">{profile.professional_title}</p>}
              {profile.location && <p className="hero-location">{profile.location}</p>}
            </div>
          </div>
          <h1 id="hero-title" data-enter>{profile.headline || name}</h1>
          <div className="hero-bottom" data-enter>
            <div className="hero-summary">
              {profile.short_introduction && <p className="hero-introduction">{profile.short_introduction}</p>}
              {profile.availability_status && (
                <p className="availability">
                  <span aria-hidden="true" />
                  {profile.availability_status}
                </p>
              )}
            </div>
            <div className="hero-actions">
              {primaryCtaUrl && profile.primary_cta_label && (
                <Link className="primary-button" href={primaryCtaUrl}>
                  {profile.primary_cta_label}
                </Link>
              )}
              {secondaryCtaUrl && profile.secondary_cta_label && (
                <Link className="secondary-button" href={secondaryCtaUrl}>
                  {profile.secondary_cta_label}
                </Link>
              )}
              {!primaryCtaUrl && data.projects.length > 0 && (
                <Link className="primary-button" href="#work">
                  View work
                </Link>
              )}
            </div>
          </div>
        </section>
      ),
    })
  }

  if (projectsMeta.visible && data.projects.length > 0) {
    orderedSections.push({
      key: 'projects',
      order: projectsMeta.order,
      node: (
        <section className="portfolio-section" id="work" aria-labelledby="work-heading" key="projects">
          <div className="section-heading">
            <p>Selected work</p>
            <h2 id="work-heading">{projectsMeta.title}</h2>
          </div>
          <div className="project-list">
            {data.projects.map((project: any) => (
              <ProjectCard
                key={project.id}
                project={project}
                categoryName={project.category_id ? categoryMap.get(project.category_id) : null}
              />
            ))}
          </div>
        </section>
      ),
    })
  }

  if (aboutMeta.visible && (profile?.detailed_biography || profile?.location || profile?.personal_interests?.length)) {
    orderedSections.push({
      key: 'about',
      order: aboutMeta.order,
      node: (
        <section className="portfolio-section about-section" id="about" aria-labelledby="about-heading" key="about">
          <div className="section-heading">
            <p>Background</p>
            <h2 id="about-heading">{aboutMeta.title}</h2>
          </div>
          <div className="about-grid">
            {profile.detailed_biography && <p className="about-copy">{profile.detailed_biography}</p>}
            <aside className="about-aside">
              {profileImage && (
                <div className="about-portrait">
                  <img src={profileImage} alt={`${name} portrait`} />
                </div>
              )}
              <dl>
                {profile.location && (
                  <>
                    <dt>Based</dt>
                    <dd>{profile.location}</dd>
                  </>
                )}
                {profile.availability_status && (
                  <>
                    <dt>Availability</dt>
                    <dd>{profile.availability_status}</dd>
                  </>
                )}
                {Array.isArray(profile.personal_interests) && profile.personal_interests.length > 0 && (
                  <>
                    <dt>Interests</dt>
                    <dd>
                      <ul className="interest-tags">
                        {profile.personal_interests.map((interest: string, idx: number) => (
                          <li key={idx}>{interest}</li>
                        ))}
                      </ul>
                    </dd>
                  </>
                )}
              </dl>
            </aside>
          </div>
        </section>
      ),
    })
  }

  if (skillsMeta.visible && data.skills.length > 0) {
    const uncategorized = data.skills.filter(
      (skill: any) => !skill.category_id || !data.skillCategories.some((c: any) => c.id === skill.category_id)
    )
    orderedSections.push({
      key: 'skills',
      order: skillsMeta.order,
      node: (
        <section className="portfolio-section" id="skills" aria-labelledby="skills-heading" key="skills">
          <div className="section-heading">
            <p>Capabilities</p>
            <h2 id="skills-heading">{skillsMeta.title}</h2>
          </div>
          <div className="skills-list">
            {data.skillCategories.map((category: any) => {
              const skills = data.skills.filter((skill: any) => skill.category_id === category.id)
              if (!skills.length) return null
              return (
                <div className="skill-group" key={category.id}>
                  <h3>{category.name}</h3>
                  <ul>
                    {skills.map((skill: any) => (
                      <li key={skill.id}>
                        {skill.name}
                        {skill.description && <span>{skill.description}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
            {uncategorized.length > 0 && (
              <div className="skill-group">
                <h3>Other</h3>
                <ul>
                  {uncategorized.map((skill: any) => (
                    <li key={skill.id}>
                      {skill.name}
                      {skill.description && <span>{skill.description}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      ),
    })
  }

  if (educationMeta.visible && data.education.length > 0) {
    orderedSections.push({
      key: 'education',
      order: educationMeta.order,
      node: (
        <section className="portfolio-section" id="education" aria-labelledby="education-heading" key="education">
          <div className="section-heading">
            <p>Learning</p>
            <h2 id="education-heading">{educationMeta.title}</h2>
          </div>
          <div className="timeline-list" data-cols={String(Math.min(data.education.length, 3))}>
            {data.education.map((item: any) => {
              const logo = safeMediaSrc(item.institution_logo_url)
              const dateRange = formatDateRange(item.start_date, item.end_date, item.currently_studying)
              const subtitle = [item.degree, item.field_of_study].filter(Boolean).join(' · ')
              return (
                <article key={item.id}>
                  {logo && <img className="timeline-logo" src={logo} alt={`${item.institution_name} logo`} />}
                  {subtitle && <p>{subtitle}</p>}
                  <h3>{item.institution_name}</h3>
                  {dateRange && <p className="timeline-date">{dateRange}</p>}
                  {item.description && <p>{item.description}</p>}
                </article>
              )
            })}
          </div>
        </section>
      ),
    })
  }

  if (experienceMeta.visible && data.experiences.length > 0) {
    orderedSections.push({
      key: 'experience',
      order: experienceMeta.order,
      node: (
        <section className="portfolio-section" id="experience" aria-labelledby="experience-heading" key="experience">
          <div className="section-heading">
            <p>Practice</p>
            <h2 id="experience-heading">{experienceMeta.title}</h2>
          </div>
          <div className="timeline-list" data-cols={String(Math.min(data.experiences.length, 3))}>
            {data.experiences.map((item: any) => {
              const logo = safeMediaSrc(item.organization_logo_url)
              const dateRange = formatDateRange(item.start_date, item.end_date, item.currently_active)
              const responsibilities = Array.isArray(item.responsibilities)
                ? item.responsibilities.filter((r: unknown): r is string => typeof r === 'string' && Boolean(r.trim()))
                : []
              return (
                <article key={item.id}>
                  {logo && <img className="timeline-logo" src={logo} alt={`${item.organization_name} logo`} />}
                  <p>
                    {item.experience_type || 'Experience'}
                    {item.location ? ` · ${item.location}` : ''}
                  </p>
                  <h3>{item.position}</h3>
                  <p>{item.organization_name}</p>
                  {dateRange && <p className="timeline-date">{dateRange}</p>}
                  {item.description && <p>{item.description}</p>}
                  {responsibilities.length > 0 && (
                    <ul className="timeline-bullets">
                      {responsibilities.map((entry: string, idx: number) => (
                        <li key={idx}>{entry}</li>
                      ))}
                    </ul>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      ),
    })
  }

  if (certificationsMeta.visible && data.certifications.length > 0) {
    orderedSections.push({
      key: 'certifications',
      order: certificationsMeta.order,
      node: (
        <section className="portfolio-section" id="certifications" aria-labelledby="certifications-heading" key="certifications">
          <div className="section-heading">
            <p>Credentials</p>
            <h2 id="certifications-heading">{certificationsMeta.title}</h2>
          </div>
          <div className="cert-list">
            {data.certifications.map((item: any) => {
              const credUrl = safeHref(item.credential_url)
              const certImg = safeMediaSrc(item.certificate_image_url)
              const dateRange = formatDateRange(item.issue_date, item.expiration_date)
              const issuerMeta = [item.issuing_organization, dateRange].filter(Boolean).join(' · ')
              return (
                <article className={certImg ? 'cert-row' : 'cert-row no-media'} key={item.id}>
                  {certImg && (
                    <a className="cert-media" href={certImg} target="_blank" rel="noreferrer" aria-label={`Open ${item.name} certificate image`}>
                      <img src={certImg} alt={`${item.name} certificate`} />
                    </a>
                  )}
                  <div className="cert-copy">
                    {issuerMeta && <p className="cert-issuer">{issuerMeta}</p>}
                    <h3>{item.name}</h3>
                    {item.description && <p className="cert-description">{item.description}</p>}
                    {(item.credential_id || credUrl) && (
                      <div className="cert-meta-footer">
                        {item.credential_id && <span className="cert-id">Credential ID: {item.credential_id}</span>}
                        {credUrl && (
                          <a className="cert-link" href={credUrl} target="_blank" rel="noreferrer">
                            View credential <span aria-hidden="true">→</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ),
    })
  }

  if (contactMeta.visible && (hasAnyContent || settings?.contact_form_available !== false)) {
    orderedSections.push({
      key: 'contact',
      order: contactMeta.order,
      node: (
        <section className="contact-section" id="contact" aria-labelledby="contact-heading" key="contact">
          <div className="contact-inner">
            <div className="section-heading">
              <p>Start a conversation</p>
              <h2 id="contact-heading">{contactMeta.title}</h2>
            </div>
            <div className="contact-grid">
              <div className="contact-details">
                {profile?.email && profile.show_email !== false && (
                  <p>
                    <span>Email</span>
                    <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  </p>
                )}
                {profile?.phone && profile.show_phone && (
                  <p>
                    <span>Phone</span>
                    <a href={`tel:${profile.phone}`}>{profile.phone}</a>
                  </p>
                )}
                {profile?.location && (
                  <p>
                    <span>Location</span>
                    {profile.location}
                  </p>
                )}
                {cvUrl && (
                  <a className="secondary-button" href={cvUrl} target="_blank" rel="noreferrer">
                    Download CV
                  </a>
                )}
              </div>
              <ContactForm available={settings?.contact_form_available !== false} />
            </div>
          </div>
        </section>
      ),
    })
  }

  orderedSections.sort((a, b) => a.order - b.order)

  return (
    <>
      <PublicHeader
        logoText={name}
        logoUrl={settings?.website_logo_url}
        navigationConfig={settings?.navigation_config}
      />
      <main>
        {!hasAnyContent && (
          <section className="portfolio-empty">
            <h2>Content is ready to be added</h2>
            <p>Portfolio sections will appear here as they are published from the administrator dashboard.</p>
          </section>
        )}
        {orderedSections.map((section) => section.node)}
      </main>
      {footerMeta.visible && (
        <PublicFooter
          content={settings?.footer_content}
          copyrightText={settings?.copyright_text}
          socialLinks={data.socialLinks}
        />
      )}
    </>
  )
}

export default function Home() {
  return (
    <Suspense fallback={<main className="portfolio-empty" aria-busy="true"><p>Loading...</p></main>}>
      <HomeContent />
    </Suspense>
  )
}
