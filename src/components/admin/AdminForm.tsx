'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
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
  const [state, formAction, pending] = useActionState(action, null)

  useEffect(() => {
    if (!state?.ok) return
    if (state.redirectTo) {
      router.replace(state.redirectTo)
    }
    router.refresh()
  }, [state, router])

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
