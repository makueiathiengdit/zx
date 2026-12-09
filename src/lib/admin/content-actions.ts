'use server'

import { eq, sql } from 'drizzle-orm'
import { redirect } from 'next/navigation'

import { db } from '@/db'
import { credentialGroups, credentials, documents, media, products, settings, type CredentialZh, type SiteSettings } from '@/db/schema'
import { requireUser } from '@/lib/auth'
import { getRawSettings } from '@/lib/data'
import {
  deleteDocument as removeDocumentFile,
  deleteImage,
  fileFromForm,
  filesFromForm,
  saveDocument,
  saveImage,
  UploadError,
} from '@/lib/uploads'

import { bool, compact, ids, int, optionalId, refreshSite, str, type FormState } from './form'

const uploadError = (err: unknown): FormState => {
  if (err instanceof UploadError) return { error: err.message }
  throw err
}

/* ---------- Corporate credentials ---------- */

export async function saveCredential(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser()
  const title = str(fd, 'title', 200)
  const group = str(fd, 'group')
  const verification = str(fd, 'verification', 2000)
  const status = str(fd, 'status') === 'published' ? 'published' : 'draft'
  if (!title) return { error: 'Title is required.' }
  if (!credentialGroups.some((g) => g.value === group)) return { error: 'Choose a group.' }
  if (status === 'published' && !verification) {
    return { error: 'Before publishing, record who verified this document, when, and the approval to publish it.' }
  }

  const removed = new Set(ids(fd, 'removeImage'))
  const imageIds = ids(fd, 'imageIds').filter((i) => !removed.has(i))
  let documentId = bool(fd, 'documentRemove') ? null : optionalId(fd, 'documentId')
  try {
    for (const file of await filesFromForm(fd.getAll('newImages'))) {
      imageIds.push((await saveImage(file.buffer, { alt: title, originalName: file.name })).id)
    }
    const doc = await fileFromForm(fd.get('newDocument'))
    if (doc) documentId = (await saveDocument(doc.buffer, doc.name, title)).id
  } catch (err) {
    return uploadError(err)
  }

  const values = {
    status: status as 'draft' | 'published',
    group,
    title,
    description: str(fd, 'description', 3000),
    documentId,
    imageIds,
    sortOrder: int(fd, 'sortOrder', 100),
    verification,
    zh: compact({ title: str(fd, 'zh_title', 200), description: str(fd, 'zh_description', 3000) }) as CredentialZh,
  }
  let savedId = id
  if (id) await db.update(credentials).set(values).where(eq(credentials.id, id))
  else savedId = (await db.insert(credentials).values(values).returning({ id: credentials.id }))[0].id
  refreshSite()
  redirect(`/admin/credentials/${savedId}?saved=1`)
}

export async function deleteCredential(id: number, _prev: FormState, _fd: FormData): Promise<FormState> {
  await requireUser()
  await db.delete(credentials).where(eq(credentials.id, id))
  refreshSite()
  redirect('/admin/credentials?deleted=1')
}

/* ---------- Media library ---------- */

export async function uploadImages(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser()
  const files = await filesFromForm(fd.getAll('files'))
  if (!files.length) return { error: 'Choose one or more images.' }
  try {
    for (const f of files) await saveImage(f.buffer, { alt: str(fd, 'alt', 300), note: str(fd, 'note', 500), originalName: f.name })
  } catch (err) {
    return uploadError(err)
  }
  redirect(`/admin/media?uploaded=${files.length}`)
}

export async function updateMedia(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser()
  await db
    .update(media)
    .set({ alt: str(fd, 'alt', 300), note: str(fd, 'note', 500) || null })
    .where(eq(media.id, id))
  refreshSite()
  return { ok: 'Saved.' }
}

/** Removes an image everywhere it is used, then deletes its files. */
export async function deleteMedia(id: number, _prev: FormState, _fd: FormData): Promise<FormState> {
  await requireUser()
  const contains = (col: typeof products.imageIds | typeof credentials.imageIds) => sql`${col} @> ${JSON.stringify([id])}::jsonb`
  for (const p of await db.select({ id: products.id, imageIds: products.imageIds }).from(products).where(contains(products.imageIds))) {
    await db.update(products).set({ imageIds: p.imageIds.filter((i) => i !== id) }).where(eq(products.id, p.id))
  }
  for (const c of await db
    .select({ id: credentials.id, imageIds: credentials.imageIds })
    .from(credentials)
    .where(contains(credentials.imageIds))) {
    await db.update(credentials).set({ imageIds: c.imageIds.filter((i) => i !== id) }).where(eq(credentials.id, c.id))
  }
  const s = await getRawSettings()
  const patch: Partial<SiteSettings> = {}
  for (const key of ['logoId', 'shareImageId', 'wechatQrId'] as const) if (s[key] === id) patch[key] = null
  if (Object.keys(patch).length) await writeSettings({ ...s, ...patch })
  await deleteImage(id) // category images are cleared by the database (ON DELETE SET NULL)
  refreshSite()
  redirect('/admin/media?deleted=1')
}

/* ---------- Document library ---------- */

export async function uploadDocument(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser()
  const file = await fileFromForm(fd.get('file'))
  if (!file) return { error: 'Choose a file.' }
  try {
    await saveDocument(file.buffer, file.name, str(fd, 'title', 200) || undefined)
  } catch (err) {
    return uploadError(err)
  }
  redirect('/admin/documents?uploaded=1')
}

export async function updateDocument(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser()
  const title = str(fd, 'title', 200)
  if (!title) return { error: 'Title is required.' }
  await db.update(documents).set({ title }).where(eq(documents.id, id))
  refreshSite()
  return { ok: 'Saved.' }
}

export async function deleteDocument(id: number, _prev: FormState, _fd: FormData): Promise<FormState> {
  await requireUser()
  const rows = await db
    .select({ id: products.id, documents: products.documents })
    .from(products)
    .where(sql`${products.documents} @> ${JSON.stringify([{ documentId: id }])}::jsonb`)
  for (const p of rows) {
    await db.update(products).set({ documents: p.documents.filter((d) => d.documentId !== id) }).where(eq(products.id, p.id))
  }
  await removeDocumentFile(id) // credentials referencing it are cleared by the database (ON DELETE SET NULL)
  refreshSite()
  redirect('/admin/documents?deleted=1')
}

/* ---------- Site settings ---------- */

async function writeSettings(data: SiteSettings) {
  await db
    .insert(settings)
    .values({ id: 1, data })
    .onConflictDoUpdate({ target: settings.id, set: { data, updatedAt: new Date() } })
}

export async function saveSettings(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser()
  const current = await getRawSettings()
  const recipients = str(fd, 'enquiryRecipients', 1000)
  const bad = recipients
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))
  if (bad.length) return { error: `Not a valid email address: ${bad.join(', ')}` }
  const email = str(fd, 'email', 200)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'The public email address is not valid.' }

  const slot = async (name: string, currentId: number | null, alt: string) => {
    const file = await fileFromForm(fd.get(name))
    if (file) return (await saveImage(file.buffer, { alt, originalName: file.name })).id
    return bool(fd, `${name}Remove`) ? null : currentId
  }

  let logoId: number | null, shareImageId: number | null, wechatQrId: number | null
  try {
    logoId = await slot('logo', current.logoId, 'Logo')
    shareImageId = await slot('shareImage', current.shareImageId, 'Share image')
    wechatQrId = await slot('wechatQr', current.wechatQrId, 'WeChat QR code')
  } catch (err) {
    return uploadError(err)
  }

  await writeSettings({
    brandName: str(fd, 'brandName', 120) || 'ZX Global Technology',
    legalName: str(fd, 'legalName', 300),
    tagline: str(fd, 'tagline', 300),
    footerAbout: str(fd, 'footerAbout', 1000),
    contactPerson: str(fd, 'contactPerson', 120),
    phone: str(fd, 'phone', 60),
    email,
    whatsapp: str(fd, 'whatsapp', 60),
    wechatId: str(fd, 'wechatId', 120),
    wechatQrId,
    city: str(fd, 'city', 200),
    address: str(fd, 'address', 500),
    businessHours: str(fd, 'businessHours', 200),
    logoId,
    shareImageId,
    enquiryRecipients: recipients,
    showPendingPlaceholders: bool(fd, 'showPendingPlaceholders'),
    zh: compact({
      tagline: str(fd, 'zh_tagline', 300),
      footerAbout: str(fd, 'zh_footerAbout', 1000),
      city: str(fd, 'zh_city', 200),
      address: str(fd, 'zh_address', 500),
      businessHours: str(fd, 'zh_businessHours', 200),
    }),
  })
  refreshSite()
  redirect('/admin/settings?saved=1')
}
