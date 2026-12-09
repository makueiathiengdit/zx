/** Helpers for reading admin form submissions. */
import { revalidatePath } from 'next/cache'

export type FormState = { error?: string; ok?: string }

export const str = (fd: FormData, key: string, max = 20000) => {
  const v = fd.get(key)
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

/** Multi-line textarea → one item per non-empty line. */
export const lines = (fd: FormData, key: string) =>
  str(fd, key)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

export const bool = (fd: FormData, key: string) => fd.get(key) === 'on'

export const int = (fd: FormData, key: string, fallback = 0) => {
  const n = Number.parseInt(str(fd, key), 10)
  return Number.isFinite(n) ? n : fallback
}

export const optionalId = (fd: FormData, key: string) => {
  const n = Number.parseInt(str(fd, key), 10)
  return Number.isFinite(n) && n > 0 ? n : null
}

export const ids = (fd: FormData, key: string) =>
  fd
    .getAll(key)
    .map((v) => Number.parseInt(String(v), 10))
    .filter((n) => Number.isFinite(n) && n > 0)

/** "Label: Value" lines → spec rows. A line without a colon becomes a label with an empty value. */
export const specLines = (fd: FormData, key: string) =>
  lines(fd, key).map((line) => {
    const i = line.indexOf(':')
    return i === -1 ? { label: line, value: '' } : { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() }
  })

export const specText = (specs: { label: string; value: string }[] | undefined) =>
  (specs || []).map((s) => `${s.label}: ${s.value}`).join('\n')

/** Drops empty strings from an object (for optional JSON fields such as translations). */
export function compact<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Partial<T> = {}
  for (const [k, v] of Object.entries(obj)) {
    if (v === '' || v === null || v === undefined) continue
    if (Array.isArray(v) && v.length === 0) continue
    if (typeof v === 'object' && !Array.isArray(v) && Object.keys(v as object).length === 0) continue
    ;(out as Record<string, unknown>)[k] = v
  }
  return out
}

/** Website pages are cached; call after any change that shows on the public site. */
export function refreshSite() {
  revalidatePath('/', 'layout')
}

export const isUniqueViolation = (err: unknown) =>
  typeof err === 'object' && err !== null && 'cause' in err
    ? (err as { cause?: { code?: string } }).cause?.code === '23505'
    : (err as { code?: string })?.code === '23505'

export const isForeignKeyViolation = (err: unknown) =>
  typeof err === 'object' && err !== null && 'cause' in err
    ? (err as { cause?: { code?: string } }).cause?.code === '23503'
    : (err as { code?: string })?.code === '23503'
