'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useAdminToast } from '@/components/admin/AdminToast'
import type { ActionResult } from '@/lib/actions/types'

export function ActionButton({
  action,
  fields,
  label,
  className = 'admin-button',
}: {
  action: (formData: FormData) => Promise<ActionResult>
  fields: Record<string, string>
  label: string
  className?: string
}) {
  const router = useRouter()
  const toast = useAdminToast()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setError(null)
    startTransition(async () => {
      const result = await action(formData)
      if (!result.ok) {
        const msg = result.error || 'Action failed.'
        setError(msg)
        toast?.showToast('error', msg)
      } else {
        toast?.showToast('success', result.message || 'Done.')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'inline-grid', gap: 4 }}>
      {Object.entries(fields).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <button className={className} type="submit" disabled={pending}>
        {pending ? 'Working...' : label}
      </button>
      {error && (
        <small className="admin-inline-error" role="alert">
          {error}
        </small>
      )}
    </form>
  )
}
