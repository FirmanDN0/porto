'use client'

import { useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { MediaAssetOption } from '@/components/admin/MediaUrlInput'

type StringItem = string

export function TagInput({ name, values = [] }: { name: string; values?: StringItem[] }) {
  const inputId = useId()
  const [items, setItems] = useState(values)
  const [draft, setDraft] = useState('')

  function add() {
    const value = draft.trim()
    if (value && !items.includes(value)) setItems([...items, value])
    setDraft('')
  }

  return (
    <div className="full admin-field-group">
      <label htmlFor={inputId}>Personal interests</label>
      <input type="hidden" name={name} value={JSON.stringify(items)} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {items.map((item) => (
          <span className="status-pill" key={item} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            {item}
            <button type="button" aria-label={`Remove ${item}`} onClick={() => setItems(items.filter((value) => value !== item))}>
              ×
            </button>
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              add()
            }
          }}
          placeholder="Add an interest"
        />
        <button className="admin-button" type="button" onClick={add}>
          Add
        </button>
      </div>
    </div>
  )
}

export function RepeatableList({ name, label, values = [] }: { name: string; label: string; values?: StringItem[] }) {
  const groupId = useId()
  const [items, setItems] = useState(values.length ? values : [''])
  return (
    <div className="full admin-field-group" role="group" aria-labelledby={groupId}>
      <span className="admin-field-label" id={groupId}>
        {label}
      </span>
      <input type="hidden" name={name} value={JSON.stringify(items.filter((item) => item.trim()))} />
      <div style={{ display: 'grid', gap: 8 }}>
        {items.map((item, index) => (
          <div key={index} style={{ display: 'flex', gap: 8 }}>
            <input
              aria-label={`${label} item ${index + 1}`}
              value={item}
              onChange={(event) => setItems(items.map((value, itemIndex) => (itemIndex === index ? event.target.value : value)))}
            />
            <button
              className="admin-button danger"
              type="button"
              aria-label={`Remove ${label} item ${index + 1}`}
              onClick={() => setItems(items.filter((_, itemIndex) => itemIndex !== index))}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <div>
        <button className="admin-button" type="button" onClick={() => setItems([...items, ''])}>
          Add {label.toLowerCase()}
        </button>
      </div>
    </div>
  )
}

export function AdditionalLinks({ name, values = [] }: { name: string; values?: { label?: string; url?: string }[] }) {
  const groupId = useId()
  const [items, setItems] = useState(values.length ? values : [{ label: '', url: '' }])
  return (
    <div className="full admin-field-group" role="group" aria-labelledby={groupId}>
      <span className="admin-field-label" id={groupId}>
        Additional links
      </span>
      <input type="hidden" name={name} value={JSON.stringify(items.filter((item) => item.label?.trim() && item.url?.trim()))} />
      <div style={{ display: 'grid', gap: 8 }}>
        {items.map((item, index) => (
          <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
            <input
              aria-label={`Link ${index + 1} label`}
              value={item.label || ''}
              placeholder="Label"
              onChange={(event) => setItems(items.map((value, itemIndex) => (itemIndex === index ? { ...value, label: event.target.value } : value)))}
            />
            <input
              aria-label={`Link ${index + 1} URL`}
              type="url"
              value={item.url || ''}
              placeholder="https://"
              onChange={(event) => setItems(items.map((value, itemIndex) => (itemIndex === index ? { ...value, url: event.target.value } : value)))}
            />
            <button
              className="admin-button danger"
              type="button"
              aria-label={`Remove link ${index + 1}`}
              onClick={() => setItems(items.filter((_, itemIndex) => itemIndex !== index))}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <div>
        <button className="admin-button" type="button" onClick={() => setItems([...items, { label: '', url: '' }])}>
          Add link
        </button>
      </div>
    </div>
  )
}

type GalleryItem = { url: string; alt_text: string }

export function GalleryField({
  name,
  values = [],
  assets = [],
}: {
  name: string
  values?: { url?: string; image_url?: string; alt_text?: string }[]
  assets?: MediaAssetOption[]
}) {
  const router = useRouter()
  const groupId = useId()
  const fileRef = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<GalleryItem[]>(
    values
      .map((item) => ({ url: String(item?.url || item?.image_url || ''), alt_text: String(item?.alt_text || '') }))
      .filter((item) => item.url || item.alt_text)
  )
  const [localAssets, setLocalAssets] = useState<MediaAssetOption[]>(assets)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const publicImages = localAssets.filter((asset) => asset.public_url && (!asset.mime_type || asset.mime_type.startsWith('image/')))

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length) return

    setUploading(true)
    setError(null)
    try {
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('bucket', 'portfolio-public')
        formData.append('alt_text', file.name)

        const response = await fetch('/api/admin/media', { method: 'POST', body: formData })
        const result = await response.json()
        if (!response.ok || !result.asset?.public_url) {
          throw new Error(result.error || `Failed to upload ${file.name}.`)
        }
        setLocalAssets((prev) => [result.asset, ...prev])
        setItems((prev) => [...prev, { url: result.asset.public_url, alt_text: '' }])
      }
      router.refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="full admin-field-group" role="group" aria-labelledby={groupId}>
      <span className="admin-field-label" id={groupId}>
        Project gallery
      </span>
      <input type="hidden" name={name} value={JSON.stringify(items.filter((item) => item.url.trim()))} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={handleUpload} />
        <button className="admin-button" type="button" disabled={uploading} onClick={() => fileRef.current?.click()}>
          {uploading ? 'Uploading...' : 'Upload gallery image'}
        </button>
        <button className="admin-button" type="button" onClick={() => setItems([...items, { url: '', alt_text: '' }])}>
          Add image URL
        </button>
        {publicImages.length > 0 && (
          <select
            aria-label="Add image from media library"
            value=""
            style={{ width: 'auto', minWidth: 220 }}
            onChange={(event) => {
              if (event.target.value) setItems([...items, { url: event.target.value, alt_text: '' }])
            }}
          >
            <option value="">Add from media library...</option>
            {publicImages.map((asset) => (
              <option key={asset.id} value={asset.public_url as string}>
                {asset.original_name || asset.name}
              </option>
            ))}
          </select>
        )}
      </div>
      {error && (
        <small className="admin-inline-error" role="alert">
          {error}
        </small>
      )}
      {items.length > 0 && (
        <div style={{ display: 'grid', gap: 10 }}>
          {items.map((item, index) => (
            <div className="admin-gallery-item" key={index}>
              {item.url ? <img src={item.url} alt={item.alt_text || ''} /> : <div className="admin-gallery-empty">No image</div>}
              <div style={{ display: 'grid', gap: 8 }}>
                <input
                  aria-label={`Gallery image ${index + 1} URL`}
                  placeholder="https://..."
                  value={item.url}
                  onChange={(event) =>
                    setItems(items.map((entry, idx) => (idx === index ? { ...entry, url: event.target.value } : entry)))
                  }
                />
                <input
                  aria-label={`Gallery image ${index + 1} alt text`}
                  placeholder="Alt text (image description)"
                  value={item.alt_text}
                  onChange={(event) =>
                    setItems(items.map((entry, idx) => (idx === index ? { ...entry, alt_text: event.target.value } : entry)))
                  }
                />
              </div>
              <button
                className="admin-button danger"
                type="button"
                aria-label={`Remove gallery image ${index + 1}`}
                onClick={() => setItems(items.filter((_, idx) => idx !== index))}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
