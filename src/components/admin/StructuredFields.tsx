'use client'

import { useState } from 'react'

type StringItem = string

export function TagInput({ name, values = [] }: { name: string; values?: StringItem[] }) {
  const [items, setItems] = useState(values)
  const [draft, setDraft] = useState('')

  function add() {
    const value = draft.trim()
    if (value && !items.includes(value)) setItems([...items, value])
    setDraft('')
  }

  return (
    <label className="full">Personal interests
      <input type="hidden" name={name} value={JSON.stringify(items)} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {items.map((item) => <span className="status-pill" key={item} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>{item}<button type="button" aria-label={`Remove ${item}`} onClick={() => setItems(items.filter((value) => value !== item))}>×</button></span>)}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); add() } }} placeholder="Add an interest" />
        <button className="admin-button" type="button" onClick={add}>Add</button>
      </div>
    </label>
  )
}

export function RepeatableList({ name, label, values = [] }: { name: string; label: string; values?: StringItem[] }) {
  const [items, setItems] = useState(values.length ? values : [''])
  return (
    <label className="full">{label}
      <input type="hidden" name={name} value={JSON.stringify(items.filter((item) => item.trim()))} />
      <div style={{ display: 'grid', gap: 8 }}>
        {items.map((item, index) => (
          <div key={index} style={{ display: 'flex', gap: 8 }}>
            <input value={item} onChange={(event) => setItems(items.map((value, itemIndex) => itemIndex === index ? event.target.value : value))} />
            <button className="admin-button danger" type="button" aria-label={`Remove ${label} item ${index + 1}`} onClick={() => setItems(items.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
          </div>
        ))}
      </div>
      <button className="admin-button" type="button" onClick={() => setItems([...items, ''])}>Add {label.toLowerCase()}</button>
    </label>
  )
}

export function AdditionalLinks({ name, values = [] }: { name: string; values?: { label?: string; url?: string }[] }) {
  const [items, setItems] = useState(values.length ? values : [{ label: '', url: '' }])
  return (
    <label className="full">Additional links
      <input type="hidden" name={name} value={JSON.stringify(items.filter((item) => item.label?.trim() && item.url?.trim()))} />
      <div style={{ display: 'grid', gap: 8 }}>
        {items.map((item, index) => (
          <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
            <input aria-label="Link label" value={item.label || ''} placeholder="Label" onChange={(event) => setItems(items.map((value, itemIndex) => itemIndex === index ? { ...value, label: event.target.value } : value))} />
            <input aria-label="Link URL" type="url" value={item.url || ''} placeholder="https://" onChange={(event) => setItems(items.map((value, itemIndex) => itemIndex === index ? { ...value, url: event.target.value } : value))} />
            <button className="admin-button danger" type="button" onClick={() => setItems(items.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
          </div>
        ))}
      </div>
      <button className="admin-button" type="button" onClick={() => setItems([...items, { label: '', url: '' }])}>Add link</button>
    </label>
  )
}
