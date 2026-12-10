import Link from 'next/link'
import { safeHref, safeMediaSrc } from '@/lib/validation'

type NavItem = { label?: unknown; href?: unknown; visible?: unknown }

const defaultLinks = [
  { label: 'Work', href: '/#work' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
]

export function PublicHeader({
  logoText,
  logoUrl,
  navigationConfig,
}: {
  logoText?: string | null
  logoUrl?: string | null
  navigationConfig?: unknown
}) {
  const safeLogo = safeMediaSrc(logoUrl)
  const configuredLinks = Array.isArray(navigationConfig)
    ? (navigationConfig as NavItem[])
        .filter((item) => item && item.visible !== false && typeof item.label === 'string' && item.label.trim())
        .map((item) => ({
          label: String(item.label).trim(),
          href: safeHref(item.href),
        }))
        .filter((item): item is { label: string; href: string } => Boolean(item.href))
    : []

  const navLinks = configuredLinks.length > 0 ? configuredLinks : defaultLinks

  return (
    <header className="public-header">
      <Link className="wordmark" href="/" aria-label="Back to portfolio home">
        {safeLogo ? (
          <img className="wordmark-logo" src={safeLogo} alt="" />
        ) : (
          <span className="wordmark-mark" aria-hidden="true" />
        )}
        <span>{logoText || 'Portfolio'}</span>
      </Link>
      <nav className="public-nav" aria-label="Primary navigation">
        {navLinks.map((item) => (
          <Link key={`${item.label}-${item.href}`} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
