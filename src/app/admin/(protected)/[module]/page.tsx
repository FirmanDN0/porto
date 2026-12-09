import Link from 'next/link'
import { requireAdmin } from '@/lib/auth/require-admin'
import { createClient } from '@/lib/supabase/server'
import { adminModules } from '@/lib/admin/modules'
import { saveAdminRecord, deleteAdminRecord } from '@/lib/actions/generic-admin'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { updateMessage, deleteMessage } from '@/lib/actions/messages-admin'
import { deleteMedia, setMediaVisibility } from '@/lib/actions/media-admin'
import { MediaManager } from '@/components/admin/MediaManager'
import { TagInput, RepeatableList, AdditionalLinks } from '@/components/admin/StructuredFields'
import { saveSections } from '@/lib/actions/sections-admin'

export default async function GenericAdminModule({ params, searchParams }: { params: Promise<{ module: string }>; searchParams: Promise<{ id?: string }> }) {
  await requireAdmin()
  const { module } = await params
  const { id: editId } = await searchParams

  if (module === 'messages') {
    const supabase = await createClient()
    if (!supabase) return <div className="admin-empty">Supabase is not configured.</div>
    const { data: messages } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(200)
    return <>
      <header className="admin-header"><div><p>Administration</p><h1>Contact messages</h1></div></header>
      <section className="admin-panel">
        <div className="admin-panel-header"><strong>Inbox</strong><span>{messages?.length ?? 0}</span></div>
        {messages?.length ? <table className="admin-table"><thead><tr><th>Sender</th><th>Subject</th><th>Status</th><th>Received</th><th>Actions</th></tr></thead><tbody>{messages.map((message) => <tr key={message.id}><td><strong>{message.sender_name}</strong><br /><small>{message.email}</small><p>{message.message}</p></td><td>{message.subject || 'No subject'}</td><td><span className="status-pill">{message.is_archived ? 'Archived' : message.is_read ? 'Read' : 'Unread'}</span></td><td>{new Date(message.created_at).toLocaleString()}</td><td><div style={{ display: 'grid', gap: 6 }}><form action={updateMessage}><input type="hidden" name="_id" value={message.id} /><input type="hidden" name="_action" value={message.is_read ? 'unread' : 'read'} /><button className="admin-button" type="submit">{message.is_read ? 'Mark unread' : 'Mark read'}</button></form><form action={updateMessage}><input type="hidden" name="_id" value={message.id} /><input type="hidden" name="_action" value={message.is_archived ? 'restore' : 'archive'} /><button className="admin-button" type="submit">{message.is_archived ? 'Restore' : 'Archive'}</button></form><form action={deleteMessage} onSubmit={(event) => { if (!confirm('Delete this message?')) event.preventDefault() }}><input type="hidden" name="_id" value={message.id} /><button className="admin-button danger" type="submit">Delete</button></form></div></td></tr>)}</tbody></table> : <div className="admin-empty">No contact messages yet.</div>}
      </section>
    </>
  }

  if (module === 'media') {
    const supabase = await createClient()
    if (!supabase) return <div className="admin-empty">Supabase is not configured.</div>
    const { data: assets } = await supabase.from('media_assets').select('*').order('created_at', { ascending: false }).limit(200)
    return <>
      <header className="admin-header"><div><p>Administration</p><h1>Media library</h1></div></header>
      <MediaManager assets={assets ?? []} />
      <section className="admin-panel">
        <div className="admin-panel-header"><strong>Uploaded files</strong><span>{assets?.length ?? 0}</span></div>
        {assets?.length ? <table className="admin-table"><thead><tr><th>Preview</th><th>Name</th><th>Type</th><th>Bucket</th><th>Actions</th></tr></thead><tbody>{assets.map((asset) => <tr key={asset.id}><td>{asset.public_url ? <img src={asset.public_url} alt={asset.alt_text || ''} style={{ width: 64, height: 48, objectFit: 'cover' }} /> : 'Document'}</td><td>{asset.original_name}</td><td>{asset.mime_type}</td><td>{asset.storage_bucket}</td><td><div style={{ display: 'flex', gap: 8 }}>{asset.public_url && <a className="admin-button" href={asset.public_url} target="_blank">Open</a>}<form action={setMediaVisibility}><input type="hidden" name="_id" value={asset.id} /><input type="hidden" name="_public" value={asset.is_public ? 'false' : 'true'} /><button className="admin-button" type="submit">{asset.is_public ? 'Unpublish' : 'Publish'}</button></form><ConfirmDelete action={deleteMedia} moduleKey="media" id={asset.id} label={asset.original_name || 'media'} /></div></td></tr>)}</tbody></table> : <div className="admin-empty">No media uploaded yet.</div>}
      </section>
    </>
  }

  const config = adminModules[module]
  if (!config) return <><header className="admin-header"><h1>Module not found</h1></header><div className="admin-panel"><div className="admin-empty">Choose a module from the administrator navigation.</div></div></>

  const supabase = await createClient()
  if (!supabase) return <><header className="admin-header"><h1>{config.title}</h1></header><div className="admin-panel"><div className="admin-empty">Supabase is not configured.</div></div></>

  let records: any[] = []
  let record: any = null

  if (config.singleton) {
    const result = await supabase.from(config.table).select('*').limit(1).maybeSingle()
    record = result.data
  } else {
    const result = await supabase.from(config.table).select('*').order('display_order', { ascending: true }).limit(100)
    records = result.data ?? []
    if (editId) record = records.find((item) => item.id === editId) ?? null
  }

  const { data: mediaAssets } = await supabase.from('media_assets').select('id,name,original_name,public_url,mime_type').order('created_at', { ascending: false }).limit(200)

  let sectionRows: any[] = []
  if (module === 'settings') {
    const { data: sections } = await supabase.from('site_sections').select('*').order('display_order')
    const keys = ['hero','projects','about','skills','education','experience','certifications','contact','footer']
    sectionRows = keys.map((key, index) => sections?.find((section) => section.section_key === key) ?? { section_key: key, title: key, is_visible: key !== 'footer', display_order: index })
  }

  function fieldValue(fieldName: string, fallback: any = '') {
    const value = record?.[fieldName]
    if (value === null || value === undefined) return fallback
    if (typeof value === 'object') return JSON.stringify(value)
    return String(value)
  }

  return (
    <>
      <header className="admin-header"><div><p>Administration</p><h1>{config.title}</h1></div>{!config.singleton && <Link className="admin-action" href={`/admin/${module}`}>New record</Link>}</header>

      {module === 'settings' && (
        <section className="admin-panel">
          <div className="admin-panel-header"><strong>Section visibility and order</strong></div>
          <form className="admin-form" action={saveSections} style={{ padding: 18 }}>
            {sectionRows.map((section, index) => (
              <div className="full" key={section.section_key} style={{ display: 'grid', gridTemplateColumns: '1fr 180px 140px', gap: 12, alignItems: 'end', borderBottom: '1px solid var(--admin-line)', paddingBottom: 12 }}>
                <input type="hidden" name="_section_key" value={section.section_key} />
                <label>Section name<input name={`title_${section.section_key}`} defaultValue={section.title || section.section_key} /></label>
                <label>Display order<input name={`order_${section.section_key}`} type="number" defaultValue={String(section.display_order ?? index)} /></label>
                <label><input type="checkbox" name={`visible_${section.section_key}`} defaultChecked={Boolean(section.is_visible)} /> Visible</label>
              </div>
            ))}
            <div className="admin-form-actions"><button className="admin-button primary" type="submit">Save sections</button></div>
          </form>
        </section>
      )}

      <section className="admin-panel">
        <div className="admin-panel-header"><strong>{config.singleton ? 'Edit content' : record ? 'Edit record' : 'Create record'}</strong></div>
        <form className="admin-form" action={saveAdminRecord} style={{ padding: 18 }}>
          <input type="hidden" name="_module" value={module} />
          {record?.id && <input type="hidden" name="_id" value={record.id} />}
          {config.fields.map((field) => {
            if (field.type === 'checkbox') {
              return <label className={field.full ? 'full' : ''} key={field.name}><input type="checkbox" name={field.name} defaultChecked={Boolean(record?.[field.name] ?? false)} />{field.label}</label>
            }
            if (field.type === 'tags') {
              let values: string[] = []
              try { values = JSON.parse(fieldValue(field.name, '[]')) } catch { values = [] }
              return <TagInput key={field.name} name={field.name} values={values} />
            }
            if (field.type === 'repeatable') {
              let values: string[] = []
              try { values = JSON.parse(fieldValue(field.name, '[]')) } catch { values = [] }
              return <RepeatableList key={field.name} name={field.name} label={field.label} values={values} />
            }
            if (field.type === 'links') {
              let values: { label?: string; url?: string }[] = []
              try { values = JSON.parse(fieldValue(field.name, '[]')) } catch { values = [] }
              return <AdditionalLinks key={field.name} name={field.name} values={values} />
            }
            if (field.type === 'media') {
              return <label className={field.full ? 'full' : ''} key={field.name}>{field.label}<select name={field.name} defaultValue={fieldValue(field.name)}><option value="">No file selected</option>{mediaAssets?.filter((asset) => asset.public_url).map((asset) => <option key={asset.id} value={asset.public_url as string}>{asset.original_name || asset.name}</option>)}</select></label>
            }
            if (field.type === 'textarea' || field.type === 'json') {
              return <label className={field.full ? 'full' : ''} key={field.name}>{field.label}<textarea name={field.name} defaultValue={fieldValue(field.name)} required={field.required} /></label>
            }
            return <label className={field.full ? 'full' : ''} key={field.name}>{field.label}<input name={field.name} type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'email' ? 'email' : field.type === 'url' ? 'url' : 'text'} defaultValue={fieldValue(field.name)} required={field.required} /></label>
          })}
          <div className="admin-form-actions"><button className="admin-button primary" type="submit">Save</button></div>
        </form>
      </section>

      {!config.singleton && (
        <section className="admin-panel">
          <div className="admin-panel-header"><strong>Records</strong><span>{records.length}</span></div>
          {records.length > 0 ? (
            <table className="admin-table"><thead><tr><th>Name</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{records.map((item) => (
              <tr key={item.id}><td>{item[config.readLabel] || item.title || item.name || item.id}</td><td>{item.is_visible === undefined ? '—' : <span className="status-pill">{item.is_visible ? 'Visible' : 'Hidden'}</span>}</td><td><div style={{ display: 'flex', gap: 8 }}><Link className="admin-button" href={`/admin/${module}?id=${item.id}`}>Edit</Link><ConfirmDelete action={deleteAdminRecord} moduleKey={module} id={item.id} label={item[config.readLabel] || 'record'} /></div></td></tr>
            ))}</tbody></table>
          ) : <div className="admin-empty">No records yet.</div>}
        </section>
      )}
    </>
  )
}
