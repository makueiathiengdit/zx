'use server'

import { and, eq, ne } from 'drizzle-orm'
import { redirect } from 'next/navigation'

import { db } from '@/db'
import { categories, products, type CategoryZh, type ProductDoc, type ProductZh } from '@/db/schema'
import { requireUser } from '@/lib/auth'
import { iconOptions } from '@/lib/icons'
import { saveDocument, saveImage, UploadError, fileFromForm, filesFromForm } from '@/lib/uploads'
import { slugify } from '@/lib/utils'

import { bool, compact, ids, int, isForeignKeyViolation, isUniqueViolation, lines, optionalId, refreshSite, specLines, str, type FormState } from './form'

const DOC_KINDS: ProductDoc['kind'][] = ['datasheet', 'manual', 'certificate', 'other']

/** Uploads a single image slot (or keeps / removes the current one). */
async function imageSlot(fd: FormData, name: string, current: number | null, alt: string) {
  const file = await fileFromForm(fd.get(name))
  if (file) return (await saveImage(file.buffer, { alt, originalName: file.name })).id
  if (bool(fd, `${name}Remove`)) return null
  return current
}

/* ---------- Products ---------- */

export async function saveProduct(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser()
  const name = str(fd, 'name', 200)
  const categoryId = optionalId(fd, 'categoryId')
  if (!name) return { error: 'Product name is required.' }
  if (!categoryId) return { error: 'Choose a category.' }
  const slug = slugify(str(fd, 'slug', 120) || name)
  if (!slug) return { error: 'The URL slug must contain letters or numbers.' }
  const [clash] = await db
    .select({ id: products.id })
    .from(products)
    .where(id ? and(eq(products.slug, slug), ne(products.id, id)) : eq(products.slug, slug))
    .limit(1)
  if (clash) return { error: `Another product already uses the URL "${slug}". Change the slug.` }

  // Images: existing (in shown order) minus removed, main first, then new uploads.
  const removed = new Set(ids(fd, 'removeImage'))
  let imageIds = ids(fd, 'imageIds').filter((i) => !removed.has(i))
  const main = optionalId(fd, 'mainImage')
  if (main && imageIds.includes(main)) imageIds = [main, ...imageIds.filter((i) => i !== main)]

  // Documents attached from the library: rows doc_0, docKind_0, …
  const documents: ProductDoc[] = []
  for (let i = 0; i < 20; i++) {
    const documentId = optionalId(fd, `doc_${i}`)
    const kind = str(fd, `docKind_${i}`) as ProductDoc['kind']
    if (documentId && !documents.some((d) => d.documentId === documentId)) {
      documents.push({ documentId, kind: DOC_KINDS.includes(kind) ? kind : 'other' })
    }
  }

  try {
    for (const file of await filesFromForm(fd.getAll('newImages'))) {
      const row = await saveImage(file.buffer, { alt: name, originalName: `${slug}-${file.name}` })
      imageIds.push(row.id)
    }
    const newDoc = await fileFromForm(fd.get('newDocument'))
    if (newDoc) {
      const row = await saveDocument(newDoc.buffer, newDoc.name, str(fd, 'newDocumentTitle', 200) || undefined)
      const kind = str(fd, 'newDocumentKind') as ProductDoc['kind']
      documents.push({ documentId: row.id, kind: DOC_KINDS.includes(kind) ? kind : 'other' })
    }
  } catch (err) {
    if (err instanceof UploadError) return { error: err.message }
    throw err
  }

  const zh: ProductZh = compact({
    name: str(fd, 'zh_name', 200),
    summary: str(fd, 'zh_summary', 1000),
    overview: str(fd, 'zh_overview'),
    intendedBuyer: str(fd, 'zh_intendedBuyer', 500),
    keySpecs: lines(fd, 'zh_keySpecs'),
    features: lines(fd, 'zh_features'),
    useCases: lines(fd, 'zh_useCases'),
    specs: specLines(fd, 'zh_specs'),
  })

  const values = {
    slug,
    status: str(fd, 'status') === 'published' ? ('published' as const) : ('draft' as const),
    name,
    model: str(fd, 'model', 120),
    categoryId,
    imageIds,
    summary: str(fd, 'summary', 1000),
    overview: str(fd, 'overview'),
    keySpecs: lines(fd, 'keySpecs').slice(0, 6),
    features: lines(fd, 'features'),
    useCases: lines(fd, 'useCases'),
    intendedBuyer: str(fd, 'intendedBuyer', 500),
    specs: specLines(fd, 'specs'),
    commercial: compact({
      moq: str(fd, 'moq', 300),
      branding: str(fd, 'branding', 300),
      samples: str(fd, 'samples', 300),
      leadTime: str(fd, 'leadTime', 300),
      warranty: str(fd, 'warranty', 300),
    }),
    documents,
    featured: bool(fd, 'featured'),
    isSample: bool(fd, 'isSample'),
    zh,
  }

  let savedId = id
  try {
    if (id) await db.update(products).set(values).where(eq(products.id, id))
    else savedId = (await db.insert(products).values(values).returning({ id: products.id }))[0].id
  } catch (err) {
    if (isUniqueViolation(err)) return { error: `Another product already uses the URL "${slug}".` }
    throw err
  }
  refreshSite()
  redirect(`/admin/products/${savedId}?saved=1`)
}

export async function deleteProduct(id: number, _prev: FormState, _fd: FormData): Promise<FormState> {
  await requireUser()
  await db.delete(products).where(eq(products.id, id))
  refreshSite()
  redirect('/admin/products?deleted=1')
}

/* ---------- Categories ---------- */

export async function saveCategory(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser()
  const title = str(fd, 'title', 150)
  if (!title) return { error: 'Title is required.' }
  const slug = slugify(str(fd, 'slug', 120) || title)
  if (!slug) return { error: 'The URL slug must contain letters or numbers.' }
  const icon = str(fd, 'icon')
  const current = id ? (await db.select().from(categories).where(eq(categories.id, id)).limit(1))[0] : null

  let imageId: number | null
  try {
    imageId = await imageSlot(fd, 'image', current?.imageId ?? null, title)
  } catch (err) {
    if (err instanceof UploadError) return { error: err.message }
    throw err
  }

  const zh: CategoryZh = compact({
    title: str(fd, 'zh_title', 150),
    summary: str(fd, 'zh_summary', 1000),
    intro: str(fd, 'zh_intro', 3000),
    productTypes: lines(fd, 'zh_productTypes'),
  })
  const values = {
    slug,
    title,
    summary: str(fd, 'summary', 1000),
    intro: str(fd, 'intro', 3000),
    productTypes: lines(fd, 'productTypes'),
    specLabels: lines(fd, 'specLabels'),
    icon: (iconOptions as readonly string[]).includes(icon) ? icon : 'package',
    imageId,
    sortOrder: int(fd, 'sortOrder', 100),
    showOnHome: bool(fd, 'showOnHome'),
    zh,
  }
  let savedId = id
  try {
    if (id) await db.update(categories).set(values).where(eq(categories.id, id))
    else savedId = (await db.insert(categories).values(values).returning({ id: categories.id }))[0].id
  } catch (err) {
    if (isUniqueViolation(err)) return { error: `Another category already uses the URL "${slug}".` }
    throw err
  }
  refreshSite()
  redirect(`/admin/categories/${savedId}?saved=1`)
}

export async function deleteCategory(id: number, _prev: FormState, _fd: FormData): Promise<FormState> {
  await requireUser()
  try {
    await db.delete(categories).where(eq(categories.id, id))
  } catch (err) {
    if (isForeignKeyViolation(err)) return { error: 'This category still has products. Move or delete them first.' }
    throw err
  }
  refreshSite()
  redirect('/admin/categories?deleted=1')
}
