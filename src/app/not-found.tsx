import Link from 'next/link'

export default function NotFound() {
  return <main className="portfolio-empty"><h1>Page not found</h1><p>The page may have moved or is not published.</p><Link className="primary-button" href="/">Return home</Link></main>
}
