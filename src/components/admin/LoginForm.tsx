'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/browser'

export function LoginForm({ initialError = null }: { initialError?: string | null }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(initialError)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    const form = new FormData(event.currentTarget)
    try {
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: String(form.get('email')),
        password: String(form.get('password')),
      })
      if (signInError) throw signInError
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Sign-in did not create a session.')
      const { data: admin } = await supabase.from('admin_users').select('is_active').eq('user_id', user.id).maybeSingle()
      if (!admin?.is_active) {
        await supabase.auth.signOut()
        throw new Error('This account is not authorized to access the dashboard.')
      }
      router.push('/admin')
      router.refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Sign-in failed.')
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-heading">
        <h1 id="login-heading">Administrator sign in</h1>
        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit}>
          <label>
            Email address
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label>
            Password
            <input name="password" type="password" required autoComplete="current-password" />
          </label>
          <button className="admin-button primary" type="submit" disabled={pending}>
            {pending ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  )
}
