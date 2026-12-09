export function PublicFooter({ content, copyrightText, socialLinks }: { content?: string | null; copyrightText?: string | null; socialLinks: any[] }) {
  return (
    <footer className="public-footer">
      <p>{content || 'Selected work and professional background.'}</p>
      <div className="footer-links">
        {socialLinks.map((link) => (
          <a key={link.id} href={link.profile_url} target="_blank" rel="noreferrer">{link.platform_name}</a>
        ))}
      </div>
      <small>{copyrightText || 'Copyright'}</small>
    </footer>
  )
}
