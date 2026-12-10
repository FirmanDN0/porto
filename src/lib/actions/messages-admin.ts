'use server'

import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/auth/require-admin'
import type { ActionResult } from '@/lib/actions/types'

export async function updateMessage(formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session expired. Sign in again.' }
  const { supabase } = session

  const id = String(formData.get('_id') || '').trim()
  const action = String(formData.get('_action') || '').trim()
  if (!id || !action) return { ok: false, error: 'Invalid message action.' }

  const payload: Record<string, boolean> = {}
  if (action === 'read') payload.is_read = true
  else if (action === 'unread') payload.is_read = false
  else if (action === 'archive') payload.is_archived = true
  else if (action === 'restore') payload.is_archived = false
  else return { ok: false, error: 'Unsupported message action.' }

  const { error } = await supabase.from('contact_messages').update(payload).eq('id', id)
  if (error) return { ok: false, error: error.message }

  revalidatePath('/admin/messages')
  revalidatePath('/admin')
  return { ok: true, message: 'Message updated.' }
}

export async function deleteMessage(formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session expired. Sign in again.' }
  const { supabase } = session

  const id = String(formData.get('_id') || '').trim()
  if (!id) return { ok: false, error: 'Invalid message.' }

  const { error } = await supabase.from('contact_messages').delete().eq('id', id)
  if (error) return { ok: false, error: error.message }

  revalidatePath('/admin/messages')
  revalidatePath('/admin')
  return { ok: true, message: 'Message deleted.' }
}
