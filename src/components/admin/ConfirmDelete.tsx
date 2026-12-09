'use client'

export function ConfirmDelete({ action, moduleKey, id, label }: { action: (formData: FormData) => void; moduleKey: string; id: string; label: string }) {
  return (
    <form action={action} onSubmit={(event) => { if (!window.confirm(`Delete ${label}? This cannot be undone.`)) event.preventDefault() }}>
      <input type="hidden" name="_module" value={moduleKey} />
      <input type="hidden" name="_id" value={id} />
      <button className="admin-button danger" type="submit">Delete</button>
    </form>
  )
}
