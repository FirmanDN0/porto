'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/require-admin'
import { adminModules } from '@/lib/admin/modules'

export async function saveAdminRecord(formData: FormData) {
  const { supabase } = await requireAdmin()
  const moduleKey = String(formData.get('_module'))
  const id = String(formData.get('_id') || '')
  const config = adminModules[moduleKey]
  if (!config) throw new Error('Unknown content module.')

  const payload: Record<string, any> = {}
  for (const field of config.fields) {
    const raw = formData.get(field.name)
    if (field.type === 'checkbox') {
      payload[field.name] = raw === 'on' || raw === 'true'
    } else if (field.type === 'number') {
      payload[field.name] = raw === null || raw === '' ? 0 : Number(raw)
    } else if (field.type === 'json' || field.type === 'tags' || field.type === 'repeatable' || field.type === 'links') {
      if (!raw || String(raw).trim() === '') {
        payload[field.name] = []
      } else {
        try { payload[field.name] = JSON.parse(String(raw)) } catch { throw new Error(`${field.label} must contain valid JSON.`) }
      }
    } else {
      const value = raw === null ? '' : String(raw).trim()
      if (field.required && !value) throw new Error(`${field.label} is required.`)
      payload[field.name] = value || null
    }
  }

  const result = id
    ? await supabase.from(config.table).update(payload).eq('id', id)
    : await supabase.from(config.table).insert(payload)

  if (result.error) throw new Error(result.error.message)
  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath(`/admin/${moduleKey}`)
  revalidatePath('/admin')
}

export async function deleteAdminRecord(formData: FormData) {
  const { supabase } = await requireAdmin()
  const moduleKey = String(formData.get('_module'))
  const id = String(formData.get('_id'))
  const config = adminModules[moduleKey]
  if (!config || !id) throw new Error('Invalid delete request.')
  const { error } = await supabase.from(config.table).delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath(`/admin/${moduleKey}`)
  revalidatePath('/admin')
}
