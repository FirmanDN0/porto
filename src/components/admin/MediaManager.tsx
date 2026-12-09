'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function MediaManager({ assets }: { assets: any[] }) {
  const router = useRouter()
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setPending(true)
    setProgress(0)
    setMessage(null)

    const request = new XMLHttpRequest()
    request.open('POST', '/api/admin/media')
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100))
    }
    request.onload = () => {
      setPending(false)
      if (request.status >= 200 && request.status < 300) {
        setMessage('Upload complete.')
        form.reset()
        router.refresh()
      } else {
        try { setMessage(JSON.parse(request.responseText).error || 'Upload failed.') } catch { setMessage('Upload failed.') }
      }
    }
    request.onerror = () => {
      setPending(false)
      setMessage('Upload failed.')
    }
    request.send(data)
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-header"><strong>Upload or replace</strong></div>
      <form className="admin-form" onSubmit={upload} style={{ padding: 18 }}>
        <label>File<input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" required /></label>
        <label>Storage bucket<select name="bucket" defaultValue="portfolio-private"><option value="portfolio-private">Private draft</option><option value="portfolio-public">Public portfolio</option></select></label>
        <label className="full">Alternative text<input name="alt_text" maxLength={300} /></label>
        <label className="full">Replace existing file (optional)<select name="replace_id" defaultValue=""><option value="">Upload new file</option>{assets.map((asset) => <option key={asset.id} value={asset.id}>{asset.original_name}</option>)}</select></label>
        {pending && <progress className="full" value={progress} max="100">{progress}%</progress>}
        {message && <p className="full" role="status">{message}</p>}
        <div className="admin-form-actions"><button className="admin-button primary" type="submit" disabled={pending}>{pending ? `Uploading ${progress}%` : 'Upload'}</button></div>
      </form>
    </section>
  )
}
