'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/require-admin'

export async function updateMessage(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = String(formData.get('_id'))
  const action = String(formData.get('_action'))
  if (!id || !action) throw new Error('Invalid message action.')
  const payload: Record<string, boolean> = {}
  if (action === 'read') payload.is_read = true
  if (action === 'unread') payload.is_read = false
  if (action === 'archive') payload.is_archived = true
  if (action === 'restore') payload.is_archived = false
  const { error } = await supabase.from('contact_messages').update(payload).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/messages')
  revalidatePath('/admin')
}

export async function deleteMessage(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = String(formData.get('_id'))
  if (!id) throw new Error('Invalid message.')
  const { error } = await supabase.from('contact_messages').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/messages')
  revalidatePath('/admin')
}
