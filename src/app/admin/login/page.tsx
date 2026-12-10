import type { Metadata } from 'next'
import { Suspense } from 'react'
import { LoginForm } from '@/components/admin/LoginForm'

export const metadata: Metadata = {
  title: 'Administrator sign in',
  robots: { index: false, follow: false },
}

async function LoginContent({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  const initialError =
    error === 'unauthorized'
      ? 'This account is not authorized to access the administrator dashboard.'
      : null

  return <LoginForm initialError={initialError} />
}

export default function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <Suspense fallback={<main className="login-page" />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  )
}
