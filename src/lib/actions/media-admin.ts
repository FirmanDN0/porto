'use server'

import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/auth/require-admin'
import type { ActionResult } from '@/lib/actions/types'

export async function setMediaVisibility(formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session expired. Sign in again.' }
  const { supabase } = session

  const id = String(formData.get('_id') || '').trim()
  const isPublic = formData.get('_public') === 'true'
  if (!id) return { ok: false, error: 'Invalid media.' }

  const { data: asset } = await supabase.from('media_assets').select('*').eq('id', id).maybeSingle()
  if (!asset) return { ok: false, error: 'Media not found.' }
  if (isPublic && asset.storage_bucket !== 'portfolio-public') {
    return { ok: false, error: 'Upload the file to the public portfolio bucket to publish it.' }
  }

  const publicUrl = isPublic ? supabase.storage.from(asset.storage_bucket).getPublicUrl(asset.storage_path).data.publicUrl : null
  const { error } = await supabase.from('media_assets').update({ is_public: isPublic, public_url: publicUrl }).eq('id', id)
  if (error) return { ok: false, error: error.message }

  revalidatePath('/admin/media')
  return { ok: true, message: isPublic ? 'Media published.' : 'Media unpublished.' }
}

export async function deleteMedia(formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession()
  if (!session) return { ok: false, error: 'Your session expired. Sign in again.' }
  const { supabase } = session

  const id = String(formData.get('_id') || '').trim()
  if (!id) return { ok: false, error: 'Invalid media.' }

  const { data: asset } = await supabase.from('media_assets').select('*').eq('id', id).maybeSingle()
  if (!asset) return { ok: false, error: 'Media not found.' }

  const { data: referenced, error: referenceError } = await supabase.rpc('media_asset_is_referenced', { p_asset_id: id })
  if (referenceError) return { ok: false, error: referenceError.message }
  if (referenced) return { ok: false, error: 'This media is referenced by portfolio content and cannot be deleted.' }

  const { error } = await supabase.from('media_assets').delete().eq('id', id)
  if (error) return { ok: false, error: error.message }

  await supabase.storage.from(asset.storage_bucket).remove([asset.storage_path])
  revalidatePath('/admin/media')
  return { ok: true, message: 'Media deleted.' }
}
