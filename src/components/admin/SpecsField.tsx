'use client'

import { useRef } from 'react'

/** Specification textarea with a button that inserts the spec labels of the selected category. */
export function SpecsField({
  name,
  defaultValue,
  templates,
  categoryField = 'categoryId',
}: {
  name: string
  defaultValue: string
  templates?: Record<string, string[]>
  categoryField?: string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const insert = () => {
    const area = ref.current
    if (!area || !templates) return
    const select = area.form?.elements.namedItem(categoryField) as HTMLSelectElement | null
    const labels = templates[select?.value || ''] || []
    const present = new Set(
      area.value
        .split('\n')
        .map((l) => l.split(':')[0].trim().toLowerCase())
        .filter(Boolean),
    )
    const add = labels.filter((l) => !present.has(l.toLowerCase())).map((l) => `${l}: `)
    if (!add.length) return
    area.value = [area.value.trimEnd(), ...add].filter(Boolean).join('\n')
    area.focus()
  }
  return (
    <div className="field">
      <textarea ref={ref} id={name} name={name} rows={10} defaultValue={defaultValue} className="mono" />
      {templates && (
        <button type="button" className="abtn btn-ghost btn-sm" onClick={insert}>
          Insert spec labels for the selected category
        </button>
      )}
    </div>
  )
}
