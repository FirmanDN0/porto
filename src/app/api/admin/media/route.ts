import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth/require-admin'

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'])

export async function POST(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }

  const { supabase } = session

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const bucket = String(formData.get('bucket') || 'portfolio-public')
    const altText = String(formData.get('alt_text') || '').trim().slice(0, 300)
    const replaceId = String(formData.get('replace_id') || '').trim()

    if (bucket !== 'portfolio-public' && bucket !== 'portfolio-private') {
      return NextResponse.json({ error: 'Invalid storage bucket.' }, { status: 400 })
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'Choose a non-empty file.' }, { status: 400 })
    }
    if (!allowedTypes.has(file.type)) {
      return NextResponse.json({ error: 'Unsupported file type.' }, { status: 400 })
    }
    if (file.size > (bucket === 'portfolio-private' ? 20 * 1024 * 1024 : 10 * 1024 * 1024)) {
      return NextResponse.json({ error: 'File is too large.' }, { status: 400 })
    }

    const sanitized = file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase()
    const safeName = sanitized || 'upload'
    const path = `${Date.now()}-${crypto.randomUUID()}-${safeName}`
    const bytes = new Uint8Array(await file.arrayBuffer())

    if (replaceId) {
      const { data: existing } = await supabase.from('media_assets').select('*').eq('id', replaceId).maybeSingle()
      if (!existing) return NextResponse.json({ error: 'Media not found.' }, { status: 404 })
      const { data: referenced, error: refError } = await supabase.rpc('media_asset_is_referenced', { p_asset_id: replaceId })
      if (refError) return NextResponse.json({ error: refError.message }, { status: 400 })
      if (referenced) return NextResponse.json({ error: 'This media is referenced and must be replaced through its content field.' }, { status: 409 })

      const { error: uploadError } = await supabase.storage.from(bucket).upload(path, bytes, { contentType: file.type, upsert: false })
      if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 400 })

      const publicUrl = bucket === 'portfolio-public' ? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl : null
      const { data: updatedAsset, error } = await supabase.from('media_assets').update({
        name: safeName,
        original_name: file.name,
        storage_bucket: bucket,
        storage_path: path,
        public_url: publicUrl,
        mime_type: file.type,
        file_size: file.size,
        alt_text: altText || null,
        is_public: bucket === 'portfolio-public',
      }).eq('id', replaceId).select('id, name, original_name, public_url, storage_bucket, mime_type').single()

      if (error) {
        await supabase.storage.from(bucket).remove([path])
        return NextResponse.json({ error: error.message }, { status: 400 })
      }
      await supabase.storage.from(existing.storage_bucket).remove([existing.storage_path])
      return NextResponse.json({ success: true, asset: updatedAsset })
    } else {
      const { error: uploadError } = await supabase.storage.from(bucket).upload(path, bytes, { contentType: file.type, upsert: false })
      if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 400 })

      const publicUrl = bucket === 'portfolio-public' ? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl : null
      const { data: createdAsset, error } = await supabase.from('media_assets').insert({
        name: safeName,
        original_name: file.name,
        storage_bucket: bucket,
        storage_path: path,
        public_url: publicUrl,
        mime_type: file.type,
        file_size: file.size,
        alt_text: altText || null,
        is_public: bucket === 'portfolio-public',
      }).select('id, name, original_name, public_url, storage_bucket, mime_type').single()

      if (error) {
        await supabase.storage.from(bucket).remove([path])
        return NextResponse.json({ error: error.message }, { status: 400 })
      }
      return NextResponse.json({ success: true, asset: createdAsset })
    }
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Upload failed.' }, { status: 500 })
  }
}
