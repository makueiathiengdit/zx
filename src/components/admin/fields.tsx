/** Small server-rendered form field helpers for the admin. */
import type { MediaItem } from '@/lib/types'

type Base = { label: string; name: string; hint?: string; required?: boolean }

export function Text({
  label,
  name,
  hint,
  required,
  defaultValue,
  type = 'text',
  placeholder,
  maxLength,
}: Base & { defaultValue?: string | number | null; type?: string; placeholder?: string; maxLength?: number }) {
  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {required && <span className="req"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue ?? ''}
        required={required}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete="off"
      />
      {hint && <small>{hint}</small>}
    </div>
  )
}

export function Area({
  label,
  name,
  hint,
  required,
  defaultValue,
  rows = 4,
  mono,
}: Base & { defaultValue?: string | null; rows?: number; mono?: boolean }) {
  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {required && <span className="req"> *</span>}
      </label>
      <textarea id={name} name={name} rows={rows} defaultValue={defaultValue ?? ''} required={required} className={mono ? 'mono' : undefined} />
      {hint && <small>{hint}</small>}
    </div>
  )
}

export function Select({
  label,
  name,
  hint,
  required,
  defaultValue,
  options,
}: Base & { defaultValue?: string | number | null; options: { value: string | number; label: string }[] }) {
  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {required && <span className="req"> *</span>}
      </label>
      <select id={name} name={name} defaultValue={defaultValue ?? ''} required={required}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && <small>{hint}</small>}
    </div>
  )
}

export function Check({ label, name, hint, defaultChecked }: Omit<Base, 'required'> & { defaultChecked?: boolean }) {
  return (
    <div className="field field-check">
      <label>
        <input type="checkbox" name={name} defaultChecked={defaultChecked} /> {label}
      </label>
      {hint && <small>{hint}</small>}
    </div>
  )
}

/** One image slot (logo, category image…): shows the current image, a replace input and a remove box. */
export function ImageSlot({ label, name, current, hint }: { label: string; name: string; current: MediaItem | null; hint?: string }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {current && (
        <div className="slot-current">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={current.sizes.thumb?.url || current.url} alt="" />
          <label className="inline-check">
            <input type="checkbox" name={`${name}Remove`} /> Remove
          </label>
        </div>
      )}
      <input id={name} name={name} type="file" accept="image/jpeg,image/png,image/webp" />
      <small>{hint || 'JPG, PNG or WebP, up to 15 MB. Resized automatically.'}</small>
    </div>
  )
}

export function Section({ title, children, description }: { title: string; children: React.ReactNode; description?: string }) {
  return (
    <section className="form-section">
      <h2>{title}</h2>
      {description && <p className="muted">{description}</p>}
      {children}
    </section>
  )
}

export function Grid({ children, cols = 2 }: { children: React.ReactNode; cols?: 2 | 3 }) {
  return <div className={`form-grid cols-${cols}`}>{children}</div>
}
