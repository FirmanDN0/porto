'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useAdminToast } from '@/components/admin/AdminToast'
import type { ActionResult } from '@/lib/actions/types'

export function ConfirmDelete({
  action,
  moduleKey,
  id,
  label,
}: {
  action: (formData: FormData) => Promise<ActionResult>
  moduleKey: string
  id: string
  label: string
}) {
  const router = useRouter()
  const toast = useAdminToast()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return
    const formData = new FormData(event.currentTarget)
    setError(null)
    startTransition(async () => {
      const result = await action(formData)
      if (!result.ok) {
        const msg = result.error || 'Delete failed.'
        setError(msg)
        toast?.showToast('error', msg)
      } else {
        toast?.showToast('success', result.message || 'Record deleted.')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'inline-grid', gap: 4 }}>
      <input type="hidden" name="_module" value={moduleKey} />
      <input type="hidden" name="_id" value={id} />
      <button className="admin-button danger" type="submit" disabled={pending}>
        {pending ? 'Deleting...' : 'Delete'}
      </button>
      {error && (
        <small className="admin-inline-error" role="alert">
          {error}
        </small>
      )}
    </form>
  )
}
