'use client'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="portfolio-empty"><h1>Something went wrong</h1><p>The content could not be loaded.</p><button className="primary-button" onClick={reset}>Try again</button></main>
}
