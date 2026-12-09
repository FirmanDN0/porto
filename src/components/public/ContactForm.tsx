'use client'

import { useState } from 'react'

export function ContactForm({ available }: { available: boolean }) {
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage(null)
    const form = event.currentTarget
    const body = Object.fromEntries(new FormData(form).entries())

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const result = await response.json()
      setMessage(result.message)
      if (response.ok) form.reset()
    } catch {
      setMessage('The message could not be sent. Try again shortly.')
    } finally {
      setPending(false)
    }
  }

  if (!available) return <p className="muted">The contact form is temporarily unavailable.</p>

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="field-row">
        <label>Name<input name="name" required minLength={2} maxLength={100} /></label>
        <label>Email<input name="email" type="email" required maxLength={254} /></label>
      </div>
      <label>Subject<input name="subject" maxLength={180} /></label>
      <label>Message<textarea name="message" required minLength={10} maxLength={5000} rows={6} /></label>
      <div className="honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {message && <p className="form-message" role="status">{message}</p>}
      <button className="primary-button" type="submit" disabled={pending}>{pending ? 'Sending...' : 'Send message'}</button>
    </form>
  )
}
