'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/require-admin'

export async function deleteMedia(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = String(formData.get('_id'))
  if (!id) throw new Error('Invalid media.')

  const { data: asset } = await supabase.from('media_assets').select('*').eq('id', id).maybeSingle()
  if (!asset) throw new Error('Media not found.')

  const { count } = await supabase
    .from('project_images')
    .select('id', { count: 'exact', head: true })
    .eq('media_asset_id', id)
  if ((count ?? 0) > 0) throw new Error('This media is referenced by a project and cannot be deleted.')

  await supabase.storage.from(asset.storage_bucket).remove([asset.storage_path])
  const { error } = await supabase.from('media_assets').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/media')
}
