'use server'

import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/auth/require-admin'
import { adminModules } from '@/lib/admin/modules'
import { isSafeHref, isSafeHttpUrl } from '@/lib/validation'
import type { ActionResult } from '@/lib/actions/types'

export async function saveAdminRecord(_prevState: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session expired. Sign in again.' }
  const { supabase } = session

  const moduleKey = String(formData.get('_module') || '')
  let id = String(formData.get('_id') || '').trim()
  const config = adminModules[moduleKey]
  if (!config) return { ok: false, error: 'Unknown content module.' }

  const payload: Record<string, any> = {}
  for (const field of config.fields) {
    const raw = formData.get(field.name)
    if (field.type === 'checkbox') {
      payload[field.name] = raw === 'on' || raw === 'true'
    } else if (field.type === 'number') {
      const num = raw === null || String(raw).trim() === '' ? 0 : Number(raw)
      if (!Number.isFinite(num) || !Number.isInteger(num)) {
        return { ok: false, error: `${field.label} must be a whole number.` }
      }
      payload[field.name] = num
    } else if (field.type === 'json' || field.type === 'tags' || field.type === 'repeatable' || field.type === 'links') {
      if (!raw || String(raw).trim() === '') {
        payload[field.name] = []
      } else {
        try {
          const parsed = JSON.parse(String(raw))
          if (!Array.isArray(parsed)) {
            return { ok: false, error: `${field.label} must be a JSON array.` }
          }
          if (field.type === 'links') {
            for (const item of parsed) {
              if (!item || typeof item !== 'object' || typeof item.url !== 'string' || !isSafeHttpUrl(item.url.trim())) {
                return { ok: false, error: `${field.label} contains an invalid URL.` }
              }
            }
          }
          payload[field.name] = parsed
        } catch {
          return { ok: false, error: `${field.label} must contain valid JSON.` }
        }
      }
    } else {
      const value = raw === null ? '' : String(raw).trim()
      if (field.required && !value) {
        return { ok: false, error: `${field.label} is required.` }
      }
      if (value) {
        if (field.type === 'url' && !isSafeHttpUrl(value)) {
          return { ok: false, error: `${field.label} must start with http:// or https://.` }
        }
        if ((field.name === 'primary_cta_url' || field.name === 'secondary_cta_url') && !isSafeHref(value)) {
          return { ok: false, error: `${field.label} must be a valid path or URL.` }
        }
        if (field.type === 'media' && !isSafeHref(value)) {
          return { ok: false, error: `${field.label} must be a valid asset URL.` }
        }
      }
      payload[field.name] = value || null
    }
  }

  if (config.singleton && !id) {
    const { data: existing } = await supabase.from(config.table).select('id').limit(1).maybeSingle()
    if (existing?.id) id = existing.id
  }

  const result = id
    ? await supabase.from(config.table).update(payload).eq('id', id).select('id').single()
    : await supabase.from(config.table).insert(payload).select('id').single()

  if (result.error) return { ok: false, error: result.error.message }

  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath(`/admin/${moduleKey}`)
  revalidatePath('/admin')

  const createdNew = !id && !config.singleton && result.data?.id
  return {
    ok: true,
    message: 'Changes saved.',
    redirectTo: createdNew ? `/admin/${moduleKey}?id=${result.data.id}` : undefined,
  }
}

export async function deleteAdminRecord(formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session expired. Sign in again.' }
  const { supabase } = session

  const moduleKey = String(formData.get('_module') || '')
  const id = String(formData.get('_id') || '').trim()
  const config = adminModules[moduleKey]
  if (!config || !id) return { ok: false, error: 'Invalid delete request.' }

  const { error } = await supabase.from(config.table).delete().eq('id', id)
  if (error) return { ok: false, error: error.message }

  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath(`/admin/${moduleKey}`)
  revalidatePath('/admin')
  return { ok: true, message: 'Record deleted.' }
}
