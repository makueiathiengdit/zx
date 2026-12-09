import 'server-only'

import { and, asc, desc, eq, ilike, inArray, ne, or, sql, type SQL } from 'drizzle-orm'
import { cache } from 'react'

import { db } from '@/db'
import {
  categories,
  credentials,
  documents,
  media,
  products,
  settings as settingsTable,
  type CategoryRow,
  type MediaRow,
  type ProductRow,
  type SiteSettings,
} from '@/db/schema'
import type { Locale } from '@/i18n/config'

import type { Category, Credential, MediaItem, Product, Settings } from './types'

/* ---------- helpers ---------- */

/** Use the translation when present, otherwise the English value. */
const pick = <T,>(en: T, zh: T | undefined, locale: Locale): T => {
  if (locale === 'en' || zh === undefined || zh === null) return en
  if (typeof zh === 'string' && !zh.trim()) return en
  if (Array.isArray(zh) && zh.length === 0) return en
  return zh
}

export const imageUrl = (file: string) => `/uploads/images/${file}`
export const documentUrl = (file: string) => `/uploads/docs/${file}`

export function toMediaItem(row: MediaRow): MediaItem {
  const size = (v?: { file: string; width: number; height: number }) =>
    v ? { url: imageUrl(v.file), width: v.width, height: v.height } : undefined
  return {
    id: row.id,
    url: imageUrl(row.file),
    alt: row.alt,
    width: row.width,
    height: row.height,
    sizes: { thumb: size(row.variants.thumb), card: size(row.variants.card), large: size(row.variants.large) },
  }
}

async function mediaMap(ids: number[]) {
  const unique = [...new Set(ids.filter(Boolean))]
  if (!unique.length) return new Map<number, MediaItem>()
  const rows = await db.select().from(media).where(inArray(media.id, unique))
  return new Map(rows.map((r) => [r.id, toMediaItem(r)]))
}

/* ---------- settings ---------- */

export const defaultSettings: SiteSettings = {
  brandName: 'ZX Global Technology',
  legalName: '',
  tagline: '',
  footerAbout: '',
  contactPerson: '',
  phone: '',
  email: '',
  whatsapp: '',
  wechatId: '',
  wechatQrId: null,
  city: '',
  address: '',
  businessHours: '',
  logoId: null,
  shareImageId: null,
  enquiryRecipients: '',
  showPendingPlaceholders: true,
  zh: {},
}

export async function getRawSettings(): Promise<SiteSettings> {
  const [row] = await db.select().from(settingsTable).where(eq(settingsTable.id, 1)).limit(1)
  return { ...defaultSettings, ...(row?.data || {}), zh: { ...(row?.data?.zh || {}) } }
}

export const getSettings = cache(async (locale: Locale): Promise<Settings> => {
  const s = await getRawSettings()
  const images = await mediaMap([s.logoId, s.shareImageId, s.wechatQrId].filter((v): v is number => !!v))
  return {
    brandName: s.brandName || 'ZX Global Technology',
    legalName: s.legalName,
    tagline: pick(s.tagline, s.zh.tagline, locale),
    footerAbout: pick(s.footerAbout, s.zh.footerAbout, locale),
    contactPerson: s.contactPerson,
    phone: s.phone,
    email: s.email,
    whatsapp: s.whatsapp,
    wechatId: s.wechatId,
    wechatQr: s.wechatQrId ? images.get(s.wechatQrId) ?? null : null,
    city: pick(s.city, s.zh.city, locale),
    address: pick(s.address, s.zh.address, locale),
    businessHours: pick(s.businessHours, s.zh.businessHours, locale),
    logo: s.logoId ? images.get(s.logoId) ?? null : null,
    shareImage: s.shareImageId ? images.get(s.shareImageId) ?? null : null,
    enquiryRecipients: s.enquiryRecipients,
    showPendingPlaceholders: s.showPendingPlaceholders,
  }
})

/* ---------- categories ---------- */

function toCategory(row: CategoryRow, locale: Locale, images: Map<number, MediaItem>): Category {
  return {
    id: row.id,
    slug: row.slug,
    title: pick(row.title, row.zh.title, locale),
    summary: pick(row.summary, row.zh.summary, locale),
    intro: pick(row.intro, row.zh.intro, locale),
    icon: row.icon,
    image: row.imageId ? images.get(row.imageId) ?? null : null,
    productTypes: pick(row.productTypes, row.zh.productTypes, locale),
    specLabels: row.specLabels,
    showOnHome: row.showOnHome,
    updatedAt: row.updatedAt,
  }
}

export const getCategories = cache(async (locale: Locale): Promise<Category[]> => {
  const rows = await db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.title))
  const images = await mediaMap(rows.map((r) => r.imageId).filter((v): v is number => !!v))
  return rows.map((r) => toCategory(r, locale, images))
})

export const getCategory = cache(async (slug: string, locale: Locale) => {
  const all = await getCategories(locale)
  return all.find((c) => c.slug === slug) ?? null
})

/* ---------- products ---------- */

async function toProducts(rows: ProductRow[], locale: Locale): Promise<Product[]> {
  if (!rows.length) return []
  const cats = await getCategories(locale)
  const catById = new Map(cats.map((c) => [c.id, c]))
  const images = await mediaMap(rows.flatMap((r) => r.imageIds))
  const docIds = [...new Set(rows.flatMap((r) => r.documents.map((d) => d.documentId)))]
  const docRows = docIds.length ? await db.select().from(documents).where(inArray(documents.id, docIds)) : []
  const docById = new Map(docRows.map((d) => [d.id, d]))

  return rows.map((r) => {
    const zh = r.zh || {}
    return {
      id: r.id,
      slug: r.slug,
      name: pick(r.name, zh.name, locale),
      model: r.model,
      category: catById.get(r.categoryId) ?? null,
      images: r.imageIds.map((id) => images.get(id)).filter((m): m is MediaItem => !!m),
      summary: pick(r.summary, zh.summary, locale),
      overview: pick(r.overview, zh.overview, locale),
      keySpecs: pick(r.keySpecs, zh.keySpecs, locale),
      features: pick(r.features, zh.features, locale),
      useCases: pick(r.useCases, zh.useCases, locale),
      intendedBuyer: pick(r.intendedBuyer, zh.intendedBuyer, locale),
      specs: pick(r.specs, zh.specs, locale),
      commercial: locale === 'en' ? r.commercial : { ...r.commercial, ...stripEmpty(zh.commercial || {}) },
      documents: r.documents
        .map((d) => {
          const doc = docById.get(d.documentId)
          return doc ? { kind: d.kind, url: documentUrl(doc.file), title: doc.title } : null
        })
        .filter((d): d is NonNullable<typeof d> => !!d),
      featured: r.featured,
      isSample: r.isSample,
      updatedAt: r.updatedAt,
    }
  })
}

const stripEmpty = <T extends object>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'string' && v.trim())) as Partial<T>

export async function findProducts(
  locale: Locale,
  opts: { categoryId?: number; q?: string; limit?: number; excludeId?: number } = {},
): Promise<Product[]> {
  const where: SQL[] = [eq(products.status, 'published')]
  if (opts.categoryId) where.push(eq(products.categoryId, opts.categoryId))
  if (opts.excludeId) where.push(ne(products.id, opts.excludeId))
  if (opts.q) {
    const like = `%${opts.q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`
    where.push(
      or(
        ilike(products.name, like),
        ilike(products.model, like),
        ilike(products.summary, like),
        sql`${products.zh}->>'name' ilike ${like}`,
      )!,
    )
  }
  const rows = await db
    .select()
    .from(products)
    .where(and(...where))
    .orderBy(desc(products.featured), asc(products.name))
    .limit(opts.limit ?? 500)
  return toProducts(rows, locale)
}

export const getProduct = cache(async (slug: string, locale: Locale): Promise<Product | null> => {
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.status, 'published')))
    .limit(1)
  const [p] = await toProducts(rows, locale)
  return p ?? null
})

/* ---------- credentials ---------- */

export const getCredentials = cache(async (locale: Locale): Promise<Credential[]> => {
  const rows = await db
    .select()
    .from(credentials)
    .where(eq(credentials.status, 'published'))
    .orderBy(asc(credentials.sortOrder))
  if (!rows.length) return []
  const images = await mediaMap(rows.flatMap((r) => r.imageIds))
  const docIds = rows.map((r) => r.documentId).filter((v): v is number => !!v)
  const docRows = docIds.length ? await db.select().from(documents).where(inArray(documents.id, docIds)) : []
  const docById = new Map(docRows.map((d) => [d.id, d]))
  return rows.map((r) => {
    const doc = r.documentId ? docById.get(r.documentId) : undefined
    return {
      id: r.id,
      group: r.group,
      title: pick(r.title, r.zh.title, locale),
      description: pick(r.description, r.zh.description, locale),
      file: doc ? { url: documentUrl(doc.file), title: doc.title } : null,
      images: r.imageIds.map((id) => images.get(id)).filter((m): m is MediaItem => !!m),
    }
  })
})
