import type { Metadata } from 'next'
import { getSiteBaseUrl } from '@/lib/validation'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(getSiteBaseUrl()),
  title: {
    default: 'Portfolio',
    template: '%s · Portfolio',
  },
  description: 'Professional portfolio',
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
