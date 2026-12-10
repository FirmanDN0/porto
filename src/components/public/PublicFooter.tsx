import { safeHref } from '@/lib/validation'

export function PublicFooter({
  content,
  copyrightText,
  socialLinks,
}: {
  content?: string | null
  copyrightText?: string | null
  socialLinks: any[]
}) {
  const validLinks = socialLinks
    .map((link) => ({ ...link, safeUrl: safeHref(link.profile_url) }))
    .filter((link) => Boolean(link.safeUrl))

  return (
    <footer className="public-footer">
      <p>{content || 'Selected work and professional background.'}</p>
      <div className="footer-links">
        {validLinks.map((link) => (
          <a key={link.id} href={link.safeUrl} target="_blank" rel="noreferrer">
            {link.platform_name}
          </a>
        ))}
      </div>
      <small>{copyrightText || 'Copyright'}</small>
    </footer>
  )
}
