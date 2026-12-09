'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/require-admin'

export async function saveSections(formData: FormData) {
  const { supabase } = await requireAdmin()
  const keys = formData.getAll('_section_key').map(String)
  for (const key of keys) {
    const title = String(formData.get(`title_${key}`) || '')
    const order = Number(formData.get(`order_${key}`) || 0)
    const visible = formData.get(`visible_${key}`) === 'on'
    const { error } = await supabase.from('site_sections').upsert({ section_key: key, title: title || null, is_visible: visible, display_order: order }, { onConflict: 'section_key' })
    if (error) throw new Error(error.message)
  }
  revalidatePath('/')
  revalidatePath('/admin/settings')
}
