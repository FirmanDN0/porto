import { Suspense } from 'react'
import Link from 'next/link'
import { requireAdmin } from '@/lib/auth/require-admin'
import { createClient } from '@/lib/supabase/server'
import { adminModules } from '@/lib/admin/modules'
import { saveAdminRecord, deleteAdminRecord } from '@/lib/actions/generic-admin'
import { AdminForm } from '@/components/admin/AdminForm'
import { ActionButton } from '@/components/admin/ActionButton'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { MediaManager } from '@/components/admin/MediaManager'
import { MediaUrlInput } from '@/components/admin/MediaUrlInput'
import { TagInput, RepeatableList, AdditionalLinks } from '@/components/admin/StructuredFields'
import { saveSections } from '@/lib/actions/sections-admin'
import { updateMessage, deleteMessage } from '@/lib/actions/messages-admin'
import { deleteMedia, setMediaVisibility } from '@/lib/actions/media-admin'

export const instant = false

async function GenericAdminModuleContent({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>
  searchParams: Promise<{ id?: string }>
}) {
  await requireAdmin()
  const { module } = await params
  const { id: editId } = await searchParams

  if (module === 'messages') {
    const supabase = await createClient()
    if (!supabase) return <div className="admin-empty">Supabase is not configured.</div>
    const { data: messages } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(200)
    return (
      <>
        <header className="admin-header">
          <div>
            <p>Administration</p>
            <h1>Contact messages</h1>
          </div>
        </header>
        <section className="admin-panel">
          <div className="admin-panel-header">
            <strong>Inbox</strong>
            <span>{messages?.length ?? 0}</span>
          </div>
          {messages?.length ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((message) => (
                  <tr key={message.id}>
                    <td>
                      <strong>{message.sender_name}</strong>
                      <br />
                      <small>{message.email}</small>
                      <p>{message.message}</p>
                    </td>
                    <td>{message.subject || 'No subject'}</td>
                    <td>
                      <span className="status-pill">{message.is_archived ? 'Archived' : message.is_read ? 'Read' : 'Unread'}</span>
                    </td>
                    <td>{new Date(message.created_at).toLocaleString()}</td>
                    <td>
                      <div style={{ display: 'grid', gap: 6 }}>
                        <ActionButton
                          action={updateMessage}
                          fields={{ _id: message.id, _action: message.is_read ? 'unread' : 'read' }}
                          label={message.is_read ? 'Mark unread' : 'Mark read'}
                        />
                        <ActionButton
                          action={updateMessage}
                          fields={{ _id: message.id, _action: message.is_archived ? 'restore' : 'archive' }}
                          label={message.is_archived ? 'Restore' : 'Archive'}
                        />
                        <ConfirmDelete action={deleteMessage} moduleKey="messages" id={message.id} label={`message from ${message.sender_name}`} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="admin-empty">No contact messages yet.</div>
          )}
        </section>
      </>
    )
  }

  if (module === 'media') {
    const supabase = await createClient()
    if (!supabase) return <div className="admin-empty">Supabase is not configured.</div>
    const { data: assets } = await supabase.from('media_assets').select('*').order('created_at', { ascending: false }).limit(200)
    return (
      <>
        <header className="admin-header">
          <div>
            <p>Administration</p>
            <h1>Media library</h1>
          </div>
        </header>
        <MediaManager assets={assets ?? []} />
        <section className="admin-panel">
          <div className="admin-panel-header">
            <strong>Uploaded files</strong>
            <span>{assets?.length ?? 0}</span>
          </div>
          {assets?.length ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Bucket</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr key={asset.id}>
                    <td>
                      {asset.public_url && asset.mime_type?.startsWith('image/') ? (
                        <img src={asset.public_url} alt={asset.alt_text || ''} style={{ width: 64, height: 48, objectFit: 'cover' }} />
                      ) : (
                        'Document'
                      )}
                    </td>
                    <td>
                      <div>{asset.original_name || asset.name}</div>
                      {asset.public_url && <small style={{ wordBreak: 'break-all', color: '#5a6270' }}>{asset.public_url}</small>}
                    </td>
                    <td>{asset.mime_type}</td>
                    <td>{asset.storage_bucket}</td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                        {asset.public_url && (
                          <a className="admin-button" href={asset.public_url} target="_blank" rel="noreferrer">
                            Open
                          </a>
                        )}
                        <ActionButton
                          action={setMediaVisibility}
                          fields={{ _id: asset.id, _public: asset.is_public ? 'false' : 'true' }}
                          label={asset.is_public ? 'Unpublish' : 'Publish'}
                        />
                        <ConfirmDelete action={deleteMedia} moduleKey="media" id={asset.id} label={asset.original_name || asset.name || 'media'} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="admin-empty">No media uploaded yet.</div>
          )}
        </section>
      </>
    )
  }

  const config = adminModules[module]
  if (!config) {
    return (
      <>
        <header className="admin-header">
          <h1>Module not found</h1>
        </header>
        <div className="admin-panel">
          <div className="admin-empty">Choose a module from the administrator navigation.</div>
        </div>
      </>
    )
  }

  const supabase = await createClient()
  if (!supabase) {
    return (
      <>
        <header className="admin-header">
          <h1>{config.title}</h1>
        </header>
        <div className="admin-panel">
          <div className="admin-empty">Supabase is not configured.</div>
        </div>
      </>
    )
  }

  let records: any[] = []
  let record: any = null

  if (config.singleton) {
    const result = await supabase.from(config.table).select('*').limit(1).maybeSingle()
    record = result.data
  } else {
    const orderColumn = module === 'technologies' ? 'name' : 'display_order'
    const result = await supabase.from(config.table).select('*').order(orderColumn, { ascending: true }).limit(100)
    records = result.data ?? []
    if (editId) record = records.find((item) => item.id === editId) ?? null
  }

  const [mediaResult, skillCategoriesResult] = await Promise.all([
    supabase.from('media_assets').select('id,name,original_name,public_url,mime_type').order('created_at', { ascending: false }).limit(200),
    module === 'skills'
      ? supabase.from('skill_categories').select('id,name').order('display_order', { ascending: true })
      : Promise.resolve({ data: [] as any[] }),
  ])
  const mediaAssets = mediaResult.data ?? []
  const skillCategories = skillCategoriesResult.data ?? []

  let sectionRows: any[] = []
  if (module === 'settings') {
    const { data: sections } = await supabase.from('site_sections').select('*').order('display_order')
    const keys = ['hero', 'projects', 'about', 'skills', 'education', 'experience', 'certifications', 'contact', 'footer']
    sectionRows = keys.map((key, index) => sections?.find((section) => section.section_key === key) ?? {
      section_key: key,
      title: key.charAt(0).toUpperCase() + key.slice(1),
      is_visible: true,
      display_order: (index + 1) * 10,
    })
  }

  function fieldValue(fieldName: string, fallback: any = '') {
    const value = record?.[fieldName]
    if (value === null || value === undefined) return fallback
    if (typeof value === 'object') return JSON.stringify(value)
    return String(value)
  }

  const formKey = `${module}-${record?.id ?? 'new'}`

  return (
    <>
      <header className="admin-header">
        <div>
          <p>Administration</p>
          <h1>{config.title}</h1>
        </div>
        {!config.singleton && (
          <Link className="admin-action" href={`/admin/${module}`}>
            New record
          </Link>
        )}
      </header>

      {module === 'settings' && (
        <section className="admin-panel">
          <div className="admin-panel-header">
            <strong>Section visibility and order</strong>
          </div>
          <AdminForm key="site-sections" className="admin-form" action={saveSections} style={{ padding: 18 }}>
            {sectionRows.map((section, index) => (
              <div
                className="full"
                key={section.section_key}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 180px 140px',
                  gap: 12,
                  alignItems: 'end',
                  borderBottom: '1px solid var(--admin-line)',
                  paddingBottom: 12,
                }}
              >
                <input type="hidden" name="_section_key" value={section.section_key} />
                <label>
                  Section name ({section.section_key})
                  <input name={`title_${section.section_key}`} defaultValue={section.title || section.section_key} />
                </label>
                <label>
                  Display order
                  <input name={`order_${section.section_key}`} type="number" defaultValue={String(section.display_order ?? index)} />
                </label>
                <label className="admin-checkbox-label" style={{ minHeight: 42 }}>
                  <input type="checkbox" name={`visible_${section.section_key}`} defaultChecked={Boolean(section.is_visible)} />
                  <span>Visible</span>
                </label>
              </div>
            ))}
            <div className="admin-form-actions">
              <button className="admin-button primary" type="submit">
                Save sections
              </button>
            </div>
          </AdminForm>
        </section>
      )}

      <section className="admin-panel">
        <div className="admin-panel-header">
          <strong>{config.singleton ? 'Edit content' : record ? 'Edit record' : 'Create record'}</strong>
        </div>
        <AdminForm key={formKey} className="admin-form" action={saveAdminRecord} style={{ padding: 18 }}>
          <input type="hidden" name="_module" value={module} />
          {record?.id && <input type="hidden" name="_id" value={record.id} />}
          {config.fields.map((field) => {
            if (field.type === 'checkbox') {
              const defaultChecked = record
                ? Boolean(record[field.name])
                : field.name === 'is_visible' || field.name === 'show_email' || field.name === 'contact_form_available'
              return (
                <label className={field.full ? 'full admin-checkbox-label' : 'admin-checkbox-label'} key={field.name}>
                  <input type="checkbox" name={field.name} defaultChecked={defaultChecked} />
                  <span>{field.label}</span>
                </label>
              )
            }
            if (field.type === 'select') {
              const options = field.optionsSource === 'skill_categories' ? skillCategories : []
              return (
                <label className={field.full ? 'full' : ''} key={field.name}>
                  {field.label}
                  <select name={field.name} defaultValue={fieldValue(field.name)}>
                    <option value="">Uncategorized</option>
                    {options.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                </label>
              )
            }
            if (field.type === 'tags') {
              let values: string[] = []
              try {
                values = JSON.parse(fieldValue(field.name, '[]'))
              } catch {
                values = []
              }
              return <TagInput key={`${field.name}-${formKey}`} name={field.name} values={Array.isArray(values) ? values : []} />
            }
            if (field.type === 'repeatable') {
              let values: string[] = []
              try {
                values = JSON.parse(fieldValue(field.name, '[]'))
              } catch {
                values = []
              }
              return <RepeatableList key={`${field.name}-${formKey}`} name={field.name} label={field.label} values={Array.isArray(values) ? values : []} />
            }
            if (field.type === 'links') {
              let values: { label?: string; url?: string }[] = []
              try {
                values = JSON.parse(fieldValue(field.name, '[]'))
              } catch {
                values = []
              }
              return <AdditionalLinks key={`${field.name}-${formKey}`} name={field.name} values={Array.isArray(values) ? values : []} />
            }
            if (field.type === 'media') {
              return (
                <MediaUrlInput
                  key={`${field.name}-${formKey}`}
                  name={field.name}
                  label={field.label}
                  defaultValue={fieldValue(field.name)}
                  assets={mediaAssets}
                  full={field.full}
                />
              )
            }
            if (field.type === 'textarea' || field.type === 'json') {
              return (
                <label className={field.full ? 'full' : ''} key={field.name}>
                  {field.label}
                  <textarea name={field.name} defaultValue={fieldValue(field.name)} required={field.required} />
                </label>
              )
            }
            return (
              <label className={field.full ? 'full' : ''} key={field.name}>
                {field.label}
                <input
                  name={field.name}
                  type={
                    field.type === 'number'
                      ? 'number'
                      : field.type === 'date'
                        ? 'date'
                        : field.type === 'email'
                          ? 'email'
                          : field.type === 'url'
                            ? 'url'
                            : 'text'
                  }
                  defaultValue={fieldValue(field.name, field.type === 'number' ? '0' : '')}
                  required={field.required}
                />
              </label>
            )
          })}
          <div className="admin-form-actions">
            <button className="admin-button primary" type="submit">
              Save
            </button>
          </div>
        </AdminForm>
      </section>

      {!config.singleton && (
        <section className="admin-panel">
          <div className="admin-panel-header">
            <strong>Records</strong>
            <span>{records.length}</span>
          </div>
          {records.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Visibility</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((item) => (
                  <tr key={item.id}>
                    <td>{item[config.readLabel] || item.title || item.name || item.id}</td>
                    <td>{item.is_visible === undefined ? '—' : <span className="status-pill">{item.is_visible ? 'Visible' : 'Hidden'}</span>}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <Link className="admin-button" href={`/admin/${module}?id=${item.id}`}>
                          Edit
                        </Link>
                        <ConfirmDelete action={deleteAdminRecord} moduleKey={module} id={item.id} label={item[config.readLabel] || 'record'} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="admin-empty">No records yet.</div>
          )}
        </section>
      )}
    </>
  )
}

export default function GenericAdminModule({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>
  searchParams: Promise<{ id?: string }>
}) {
  return (
    <Suspense fallback={<div className="admin-empty">Loading module...</div>}>
      <GenericAdminModuleContent params={params} searchParams={searchParams} />
    </Suspense>
  )
}
