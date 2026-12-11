'use client'

import { useActionState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAdminToast } from '@/components/admin/AdminToast'
import type { ActionResult } from '@/lib/actions/types'

export function AdminForm({
  action,
  className,
  style,
  children,
}: {
  action: (prevState: ActionResult | null, formData: FormData) => Promise<ActionResult>
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  const router = useRouter()
  const toast = useAdminToast()
  const [state, formAction, pending] = useActionState(action, null)
  const lastHandledRef = useRef<ActionResult | null>(null)

  useEffect(() => {
    if (!state || state === lastHandledRef.current) return
    lastHandledRef.current = state

    if (state.error) {
      toast?.showToast('error', state.error)
      return
    }
    if (state.ok) {
      toast?.showToast('success', state.message || 'Changes saved.')
      if (state.redirectTo) {
        router.replace(state.redirectTo)
      }
      router.refresh()
    }
  }, [state, router, toast])

  return (
    <form className={className} action={formAction} style={style} aria-busy={pending}>
      {state?.error && (
        <p className="admin-feedback error full" role="alert">
          {state.error}
        </p>
      )}
      {state?.ok && state.message && (
        <p className="admin-feedback success full" role="status">
          {state.message}
        </p>
      )}
      {children}
    </form>
  )
}
