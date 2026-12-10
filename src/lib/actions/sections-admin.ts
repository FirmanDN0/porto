'use server'

import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/auth/require-admin'
import type { ActionResult } from '@/lib/actions/types'

export async function saveSections(_prevState: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session expired. Sign in again.' }
  const { supabase } = session

  const keys = formData.getAll('_section_key').map(String)
  for (const key of keys) {
    const title = String(formData.get(`title_${key}`) || '').trim()
    const orderRaw = formData.get(`order_${key}`)
    const order = orderRaw === null || String(orderRaw).trim() === '' ? 0 : Number(orderRaw)
    if (!Number.isFinite(order) || !Number.isInteger(order)) {
      return { ok: false, error: `Display order for ${key} must be a whole number.` }
    }
    const visible = formData.get(`visible_${key}`) === 'on'
    const { error } = await supabase
      .from('site_sections')
      .upsert({ section_key: key, title: title || null, is_visible: visible, display_order: order }, { onConflict: 'section_key' })
    if (error) return { ok: false, error: error.message }
  }

  revalidatePath('/')
  revalidatePath('/admin/settings')
  return { ok: true, message: 'Section settings saved.' }
}
