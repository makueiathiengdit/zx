/**
 * File storage on the server's disk.
 *
 *   UPLOAD_DIR/public/images   product & site images (+ resized WebP variants), served at /uploads/images/…
 *   UPLOAD_DIR/public/docs     datasheets, manuals, certificates, served at /uploads/docs/…
 *   UPLOAD_DIR/private/…       enquiry attachments, only downloadable by signed-in admins
 */
import { randomBytes } from 'crypto'
import { mkdir, readFile, unlink, writeFile } from 'fs/promises'
import path from 'path'

import { eq } from 'drizzle-orm'
import sharp, { type Metadata } from 'sharp'

import { db } from '@/db'
import { documents, media, type ImageVariant } from '@/db/schema'

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'))
export const PUBLIC_DIR = path.join(UPLOAD_DIR, 'public')
export const PRIVATE_DIR = path.join(UPLOAD_DIR, 'private')

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024
export const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024

const newName = () => `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}`

const safeBase = (name: string) =>
  name
    .replace(/\.[^.]+$/, '')
    .normalize('NFKD')
    .replace(/[^\w-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50)
    .toLowerCase() || 'file'

/** Resolves a path inside a base folder, refusing anything that escapes it. */
export function safeJoin(base: string, ...parts: string[]) {
  const target = path.resolve(base, ...parts)
  if (target !== base && !target.startsWith(base + path.sep)) throw new Error('Invalid path')
  return target
}

/* ---------- File type detection by content (never trust the browser) ---------- */

export type DetectedType = { mime: string; ext: string }

export function detectType(buf: Buffer): DetectedType | null {
  const hex = buf.subarray(0, 12).toString('hex')
  if (buf.subarray(0, 5).toString('latin1') === '%PDF-') return { mime: 'application/pdf', ext: 'pdf' }
  if (hex.startsWith('89504e47')) return { mime: 'image/png', ext: 'png' }
  if (hex.startsWith('ffd8ff')) return { mime: 'image/jpeg', ext: 'jpg' }
  if (hex.startsWith('52494646') && buf.subarray(8, 12).toString('latin1') === 'WEBP')
    return { mime: 'image/webp', ext: 'webp' }
  if (hex.startsWith('504b0304')) {
    // ZIP container: Word / Excel files are ZIPs with a known first entry.
    const head = buf.subarray(0, 2000).toString('latin1')
    if (head.includes('word/')) return { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ext: 'docx' }
    if (head.includes('xl/')) return { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ext: 'xlsx' }
    return { mime: 'application/zip', ext: 'zip' }
  }
  if (hex.startsWith('d0cf11e0a1b11ae1')) return { mime: 'application/msword', ext: 'doc' } // legacy Office (doc/xls)
  return null
}

/* ---------- Images ---------- */

const SIZES = {
  thumb: { width: 480, height: 480, fit: 'contain' as const },
  card: { width: 800 },
  large: { width: 1600 },
}

/** Validates, converts to WebP and stores an image with resized variants. Returns the new media row. */
export async function saveImage(input: Buffer, opts: { alt?: string; note?: string; originalName?: string } = {}) {
  if (input.length > MAX_IMAGE_BYTES) throw new UploadError('Image is larger than 15 MB.')
  let meta: Metadata
  try {
    meta = await sharp(input).metadata()
  } catch {
    throw new UploadError('This file is not a valid image.')
  }
  if (!meta.width || !meta.height || !['jpeg', 'png', 'webp', 'gif', 'avif', 'tiff', 'svg'].includes(meta.format || '')) {
    throw new UploadError('Unsupported image format. Use JPG, PNG or WebP.')
  }

  const dir = path.join(PUBLIC_DIR, 'images')
  await mkdir(dir, { recursive: true })
  const base = `${safeBase(opts.originalName || opts.alt || 'image')}-${newName()}`

  const original = await sharp(input).rotate().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toBuffer({ resolveWithObject: true })
  await writeFile(path.join(dir, `${base}.webp`), original.data)

  const variants: Record<string, ImageVariant> = {}
  for (const [key, size] of Object.entries(SIZES)) {
    if ('height' in size) {
      const out = await sharp(input)
        .rotate()
        .resize({ ...size, background: { r: 255, g: 255, b: 255, alpha: 1 } })
        .flatten({ background: '#ffffff' })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true })
      await writeFile(path.join(dir, `${base}-${key}.webp`), out.data)
      variants[key] = { file: `${base}-${key}.webp`, width: out.info.width, height: out.info.height }
    } else if (original.info.width > size.width) {
      const out = await sharp(input).rotate().resize({ width: size.width }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true })
      await writeFile(path.join(dir, `${base}-${key}.webp`), out.data)
      variants[key] = { file: `${base}-${key}.webp`, width: out.info.width, height: out.info.height }
    }
  }

  const [row] = await db
    .insert(media)
    .values({
      file: `${base}.webp`,
      width: original.info.width,
      height: original.info.height,
      variants,
      alt: opts.alt || '',
      note: opts.note || null,
    })
    .returning()
  return row
}

export async function deleteImage(id: number) {
  const [row] = await db.delete(media).where(eq(media.id, id)).returning()
  if (!row) return
  const files = [row.file, ...Object.values(row.variants).map((v) => v?.file)].filter(Boolean) as string[]
  await Promise.all(files.map((f) => unlink(safeJoin(path.join(PUBLIC_DIR, 'images'), f)).catch(() => {})))
}

/* ---------- Public documents ---------- */

const DOC_TYPES = ['pdf', 'png', 'jpg', 'webp', 'docx', 'xlsx', 'doc', 'zip']

export async function saveDocument(input: Buffer, originalName: string, title?: string) {
  if (input.length > MAX_DOCUMENT_BYTES) throw new UploadError('File is larger than 25 MB.')
  const type = detectType(input)
  if (!type || !DOC_TYPES.includes(type.ext)) throw new UploadError('Unsupported file type. Use PDF, image, Word or Excel.')
  const dir = path.join(PUBLIC_DIR, 'docs')
  await mkdir(dir, { recursive: true })
  const file = `${safeBase(originalName)}-${newName()}.${type.ext}`
  await writeFile(path.join(dir, file), input)
  const [row] = await db
    .insert(documents)
    .values({
      title: title?.trim() || originalName.replace(/\.[^.]+$/, ''),
      file,
      originalName: originalName.slice(0, 200),
      mimeType: type.mime,
      size: input.length,
    })
    .returning()
  return row
}

export async function deleteDocument(id: number) {
  const [row] = await db.delete(documents).where(eq(documents.id, id)).returning()
  if (row) await unlink(safeJoin(path.join(PUBLIC_DIR, 'docs'), row.file)).catch(() => {})
}

/* ---------- Private enquiry attachments ---------- */

const ATTACHMENT_TYPES = ['pdf', 'png', 'jpg', 'webp', 'docx', 'xlsx', 'doc', 'zip']

export async function savePrivateAttachment(input: Buffer, originalName: string) {
  const type = detectType(input)
  if (!type || !ATTACHMENT_TYPES.includes(type.ext)) throw new UploadError('fileType')
  const dir = path.join(PRIVATE_DIR, 'enquiries')
  await mkdir(dir, { recursive: true })
  const file = `${newName()}.${type.ext}`
  await writeFile(path.join(dir, file), input)
  return { file, mime: type.mime, name: `${safeBase(originalName)}.${type.ext}` }
}

export async function readPrivateAttachment(file: string) {
  return readFile(safeJoin(path.join(PRIVATE_DIR, 'enquiries'), file))
}

export async function deletePrivateAttachment(file: string) {
  await unlink(safeJoin(path.join(PRIVATE_DIR, 'enquiries'), file)).catch(() => {})
}

export class UploadError extends Error {}

/** Reads a File from a form into a Buffer, or null when no file was chosen. */
export async function fileFromForm(value: FormDataEntryValue | null): Promise<{ buffer: Buffer; name: string } | null> {
  if (!value || typeof value === 'string' || value.size === 0) return null
  return { buffer: Buffer.from(await value.arrayBuffer()), name: value.name || 'file' }
}

export async function filesFromForm(values: FormDataEntryValue[]) {
  const out: { buffer: Buffer; name: string }[] = []
  for (const v of values) {
    const f = await fileFromForm(v)
    if (f) out.push(f)
  }
  return out
}
