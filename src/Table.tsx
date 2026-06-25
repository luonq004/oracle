import { useState } from 'react'

export type Column<T> = {
  key: keyof T
  header: string
  width?: number
  editor?: 'text' | 'date' | 'select'
  options?: Array<T[keyof T]>
  render?: (row: T) => React.ReactNode
  validate?: (value: any, row: T) => string | null
}

type Props<T> = {
  data: Array<T>
  columns: Array<Column<T>>
  onSave: (row: T) => void
}

export function EditableTable<T extends { id: number }>({
  data,
  columns,
  onSave,
}: Props<T>) {
  const [editingRow, setEditingRow] = useState<number | null>(null)
  const [draft, setDraft] = useState<T | null>(null)

  const startEdit = (row: T) => {
    setEditingRow(row.id)
    setDraft({ ...row })
  }

  const cancelEdit = () => {
    setEditingRow(null)
    setDraft(null)
  }

  const handleChange = (key: keyof T, value: any) => {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  const save = () => {
    if (!draft) return

    for (const col of columns) {
      if (col.validate) {
        const err = col.validate(draft[col.key], draft)
        if (err) {
          alert(err)
          return
        }
      }
    }

    console.log('Saving row:', draft)

    onSave(draft)
    cancelEdit()
  }

  return (
    <table border={1} cellPadding={6}>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={String(c.key)}>{c.header}</th>
          ))}
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        {data.map((row) => {
          const isEditing = editingRow === row.id && draft

          return (
            <tr key={row.id}>
              {columns.map((col) => {
                const value = isEditing ? draft[col.key] : row[col.key]

                if (!isEditing)
                  return <td key={String(col.key)}>{String(value)}</td>

                switch (col.editor) {
                  case 'date':
                    return (
                      <td key={String(col.key)}>
                        <input
                          type="date"
                          value={value as string}
                          onChange={(e) =>
                            handleChange(col.key, e.target.value)
                          }
                        />
                      </td>
                    )

                  case 'select':
                    return (
                      <td key={String(col.key)}>
                        <select
                          value={value as string}
                          onChange={(e) =>
                            handleChange(col.key, e.target.value)
                          }
                        >
                          {col.options?.map((o) => (
                            <option key={String(o)} value={String(o)}>
                              {String(o)}
                            </option>
                          ))}
                        </select>
                      </td>
                    )

                  default:
                    return (
                      <td key={String(col.key)}>
                        <input
                          value={value as string}
                          onChange={(e) =>
                            handleChange(col.key, e.target.value)
                          }
                        />
                      </td>
                    )
                }
              })}

              <td>
                {isEditing ? (
                  <>
                    <button onClick={save}>Save</button>
                    <button onClick={cancelEdit}>Cancel</button>
                  </>
                ) : (
                  <button onClick={() => startEdit(row)}>Edit</button>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
