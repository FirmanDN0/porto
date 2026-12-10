'use client'

import { useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

export type MediaAssetOption = {
  id: string
  name: string
  original_name?: string | null
  public_url: string | null
  mime_type?: string | null
}

function looksLikePdf(url: string, mime?: string | null) {
  if (mime === 'application/pdf') return true
  return /\.pdf($|\?)/i.test(url)
}

export function MediaUrlInput({
  name,
  label,
  defaultValue = '',
  assets,
  full = false,
  accept = 'image/jpeg,image/png,image/webp,image/gif,application/pdf',
}: {
  name: string
  label: string
  defaultValue?: string
  assets: MediaAssetOption[]
  full?: boolean
  accept?: string
}) {
  const router = useRouter()
  const inputId = useId()
  const selectId = useId()
  const fileRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState(defaultValue)
  const [localAssets, setLocalAssets] = useState<MediaAssetOption[]>(assets)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const publicAssets = localAssets.filter((asset) => asset.public_url)
  const matchedAsset = publicAssets.find((asset) => asset.public_url === value)

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploading(true)
    setUploadError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('bucket', 'portfolio-public')
      formData.append('alt_text', label)

      const response = await fetch('/api/admin/media', {
        method: 'POST',
        body: formData,
      })
      const result = await response.json()
      if (!response.ok || !result.asset?.public_url) {
        throw new Error(result.error || 'Upload failed.')
      }

      setLocalAssets((prev) => [result.asset, ...prev])
      setValue(result.asset.public_url)
      router.refresh()
    } catch (caught) {
      setUploadError(caught instanceof Error ? caught.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className={full ? 'full admin-field-group' : 'admin-field-group'}>
      <label htmlFor={inputId}>{label}</label>
      <div className="admin-media-row">
        <input
          id={inputId}
          name={name}
          type="text"
          value={value}
          placeholder="https://... or upload / choose media"
          onChange={(event) => setValue(event.target.value)}
        />
        <input
          ref={fileRef}
          type="file"
          accept={accept}
          hidden
          onChange={handleFileUpload}
        />
        <button
          className="admin-button"
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? 'Uploading...' : 'Upload file'}
        </button>
        {value && (
          <button
            className="admin-button danger"
            type="button"
            onClick={() => setValue('')}
          >
            Clear
          </button>
        )}
      </div>

      <select
        id={selectId}
        aria-label={`Choose ${label} from media library`}
        value={matchedAsset?.public_url ?? ''}
        onChange={(event) => {
          if (event.target.value) setValue(event.target.value)
        }}
      >
        <option value="">
          {publicAssets.length > 0 ? 'Choose from uploaded media...' : 'No public media uploaded yet (use Upload file)'}
        </option>
        {publicAssets.map((asset) => (
          <option key={asset.id} value={asset.public_url as string}>
            {asset.original_name || asset.name}
          </option>
        ))}
      </select>

      {uploadError && (
        <small className="admin-inline-error" role="alert">
          {uploadError}
        </small>
      )}

      {value && (
        <div className="admin-media-preview">
          {looksLikePdf(value, matchedAsset?.mime_type) ? (
            <a href={value} target="_blank" rel="noreferrer">
              Open selected document
            </a>
          ) : (
            <img src={value} alt={`${label} preview`} />
          )}
        </div>
      )}
    </div>
  )
}
