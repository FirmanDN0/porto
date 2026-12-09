import Link from 'next/link'

export function PublicHeader({ logoText }: { logoText?: string | null }) {
  return (
    <header className="public-header">
      <Link className="wordmark" href="/" aria-label="Back to portfolio home">
        <span className="wordmark-mark" aria-hidden="true" />
        <span>{logoText || 'Portfolio'}</span>
      </Link>
      <nav className="public-nav" aria-label="Primary navigation">
        <Link href="/#work">Work</Link>
        <Link href="/#about">About</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
    </header>
  )
}
