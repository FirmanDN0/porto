'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/require-admin'

export async function setMediaVisibility(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = String(formData.get('_id'))
  const isPublic = formData.get('_public') === 'true'
  if (!id) throw new Error('Invalid media.')

  const { data: asset } = await supabase.from('media_assets').select('*').eq('id', id).maybeSingle()
  if (!asset) throw new Error('Media not found.')
  if (isPublic && asset.storage_bucket !== 'portfolio-public') throw new Error('Move the file to the public bucket before publishing it.')

  const publicUrl = isPublic ? supabase.storage.from(asset.storage_bucket).getPublicUrl(asset.storage_path).data.publicUrl : null
  const { error } = await supabase.from('media_assets').update({ is_public: isPublic, public_url: publicUrl }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/media')
}

export async function deleteMedia(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = String(formData.get('_id'))
  if (!id) throw new Error('Invalid media.')

  const { data: asset } = await supabase.from('media_assets').select('*').eq('id', id).maybeSingle()
  if (!asset) throw new Error('Media not found.')

  const { data: referenced, error: referenceError } = await supabase.rpc('media_asset_is_referenced', { p_asset_id: id })
  if (referenceError) throw new Error(referenceError.message)
  if (referenced) throw new Error('This media is referenced by portfolio content and cannot be deleted.')

  const { error } = await supabase.from('media_assets').delete().eq('id', id)
  if (error) throw new Error(error.message)
  await supabase.storage.from(asset.storage_bucket).remove([asset.storage_path])
  revalidatePath('/admin/media')
}
