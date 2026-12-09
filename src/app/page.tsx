import Link from 'next/link'
import type { Metadata } from 'next'
import { getPublicData } from '@/lib/queries/public'
import { PublicHeader } from '@/components/public/PublicHeader'
import { PublicFooter } from '@/components/public/PublicFooter'
import { ProjectCard } from '@/components/public/ProjectCard'
import { ContactForm } from '@/components/public/ContactForm'

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublicData()
  const title = data.settings?.default_seo_title || data.settings?.website_title || data.profile?.full_name || 'Portfolio'
  const description = data.settings?.default_seo_description || data.settings?.website_description || data.profile?.short_introduction || 'Professional portfolio'
  return { title, description, openGraph: { title, description, images: data.settings?.open_graph_image_url ? [data.settings.open_graph_image_url] : [] } }
}

function visible(sections: any[], key: string) {
  const section = sections.find((item) => item.section_key === key)
  return section ? section.is_visible : true
}

export default async function Home() {
  const data = await getPublicData()
  const profile = data.profile
  const settings = data.settings
  const name = profile?.full_name || 'Portfolio'

  return (
    <>
      <PublicHeader logoText={name} />
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy" data-enter>
            {profile?.professional_title && <p className="hero-kicker">{profile.professional_title}</p>}
            <h1 id="hero-title">{profile?.headline || name}</h1>
            {profile?.short_introduction && <p className="hero-introduction">{profile.short_introduction}</p>}
            <div className="hero-actions">
              {profile?.primary_cta_url && profile?.primary_cta_label && <Link className="primary-button" href={profile.primary_cta_url}>{profile.primary_cta_label}</Link>}
              {profile?.secondary_cta_url && profile?.secondary_cta_label && <Link className="secondary-button" href={profile.secondary_cta_url}>{profile.secondary_cta_label}</Link>}
              {!profile?.primary_cta_url && data.projects.length > 0 && <Link className="primary-button" href="#work">View work</Link>}
            </div>
            {profile?.availability_status && <p className="availability"><span aria-hidden="true" />{profile.availability_status}</p>}
          </div>
          <div className="hero-portrait" data-enter>
            {profile?.profile_image_url ? (
              <img src={profile.profile_image_url} alt={`${name} profile portrait`} />
            ) : (
              <div className="portrait-placeholder" aria-label="Profile image not added yet"><span>{name === 'Portfolio' ? 'P' : name.slice(0, 1)}</span></div>
            )}
          </div>
        </section>

        {visible(data.sections, 'projects') && data.projects.length > 0 && (
          <section className="portfolio-section" id="work" aria-labelledby="work-heading">
            <div className="section-heading"><p>Selected work</p><h2 id="work-heading">Projects</h2></div>
            <div className="project-list">{data.projects.map((project: any) => <ProjectCard key={project.id} project={project} />)}</div>
          </section>
        )}

        {visible(data.sections, 'about') && (profile?.detailed_biography || profile?.location || profile?.personal_interests?.length) && (
          <section className="portfolio-section about-section" id="about" aria-labelledby="about-heading">
            <div className="section-heading"><p>Background</p><h2 id="about-heading">About</h2></div>
            <div className="about-grid">
              {profile.detailed_biography && <p className="about-copy">{profile.detailed_biography}</p>}
              <dl>
                {profile.location && <><dt>Based</dt><dd>{profile.location}</dd></>}
                {profile.availability_status && <><dt>Availability</dt><dd>{profile.availability_status}</dd></>}
                {profile.personal_interests?.length > 0 && <><dt>Interests</dt><dd>{profile.personal_interests.join(', ')}</dd></>}
              </dl>
            </div>
          </section>
        )}

        {visible(data.sections, 'skills') && data.skills.length > 0 && (
          <section className="portfolio-section" id="skills" aria-labelledby="skills-heading">
            <div className="section-heading"><p>Capabilities</p><h2 id="skills-heading">Skills</h2></div>
            <div className="skills-list">
              {data.skillCategories.map((category: any) => {
                const skills = data.skills.filter((skill: any) => skill.category_id === category.id)
                if (!skills.length) return null
                return <div className="skill-group" key={category.id}><h3>{category.name}</h3><ul>{skills.map((skill: any) => <li key={skill.id}>{skill.name}{skill.description && <span>{skill.description}</span>}</li>)}</ul></div>
              })}
              {data.skills.filter((skill: any) => !skill.category_id).length > 0 && <div className="skill-group"><h3>Other</h3><ul>{data.skills.filter((skill: any) => !skill.category_id).map((skill: any) => <li key={skill.id}>{skill.name}</li>)}</ul></div>}
            </div>
          </section>
        )}

        {visible(data.sections, 'education') && data.education.length > 0 && (
          <section className="portfolio-section" id="education" aria-labelledby="education-heading">
            <div className="section-heading"><p>Learning</p><h2 id="education-heading">Education</h2></div>
            <div className="timeline-list">{data.education.map((item: any) => <article key={item.id}><p>{item.degree || item.field_of_study}</p><h3>{item.institution_name}</h3>{item.description && <p>{item.description}</p>}</article>)}</div>
          </section>
        )}

        {visible(data.sections, 'experience') && data.experiences.length > 0 && (
          <section className="portfolio-section" id="experience" aria-labelledby="experience-heading">
            <div className="section-heading"><p>Practice</p><h2 id="experience-heading">Experience</h2></div>
            <div className="timeline-list">{data.experiences.map((item: any) => <article key={item.id}><p>{item.experience_type || 'Experience'}{item.location ? ` · ${item.location}` : ''}</p><h3>{item.position}</h3><p>{item.organization_name}</p>{item.description && <p>{item.description}</p>}</article>)}</div>
          </section>
        )}

        {visible(data.sections, 'certifications') && data.certifications.length > 0 && (
          <section className="portfolio-section" id="certifications" aria-labelledby="certifications-heading">
            <div className="section-heading"><p>Credentials</p><h2 id="certifications-heading">Certifications</h2></div>
            <div className="timeline-list">{data.certifications.map((item: any) => <article key={item.id}><p>{item.issuing_organization}</p><h3>{item.name}</h3>{item.credential_url && <a href={item.credential_url} target="_blank" rel="noreferrer">View credential</a>}</article>)}</div>
          </section>
        )}

        {visible(data.sections, 'contact') && (
          <section className="portfolio-section contact-section" id="contact" aria-labelledby="contact-heading">
            <div className="section-heading"><p>Start a conversation</p><h2 id="contact-heading">Contact</h2></div>
            <div className="contact-grid">
              <div className="contact-details">
                {profile?.email && profile.show_email !== false && <p><span>Email</span><a href={`mailto:${profile.email}`}>{profile.email}</a></p>}
                {profile?.phone && profile.show_phone && <p><span>Phone</span><a href={`tel:${profile.phone}`}>{profile.phone}</a></p>}
                {profile?.location && <p><span>Location</span>{profile.location}</p>}
                {profile?.cv_url && <a className="secondary-button" href={profile.cv_url} target="_blank" rel="noreferrer">Download CV</a>}
              </div>
              <ContactForm available={settings?.contact_form_available !== false} />
            </div>
          </section>
        )}

        {!profile && data.projects.length === 0 && (
          <section className="portfolio-empty"><h2>Content is ready to be added</h2><p>Portfolio sections will appear here as they are published from the administrator dashboard.</p></section>
        )}
      </main>
      <PublicFooter content={settings?.footer_content} copyrightText={settings?.copyright_text} socialLinks={data.socialLinks} />
    </>
  )
}
