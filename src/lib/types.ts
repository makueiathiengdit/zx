/** Shapes the website components work with (already localized). */
import type { Commercial, ProductDoc, Spec } from '@/db/schema'

export type ImageSize = { url: string; width: number; height: number }

export type MediaItem = {
  id: number
  url: string
  alt: string
  width: number
  height: number
  sizes: { thumb?: ImageSize; card?: ImageSize; large?: ImageSize }
}

export type Category = {
  id: number
  slug: string
  title: string
  summary: string
  intro: string
  icon: string
  image: MediaItem | null
  productTypes: string[]
  specLabels: string[]
  showOnHome: boolean
  updatedAt: Date
}

export type ProductDocument = { kind: ProductDoc['kind']; url: string; title: string }

export type Product = {
  id: number
  slug: string
  name: string
  model: string
  category: Category | null
  images: MediaItem[]
  summary: string
  overview: string
  keySpecs: string[]
  features: string[]
  useCases: string[]
  intendedBuyer: string
  specs: Spec[]
  commercial: Commercial
  documents: ProductDocument[]
  featured: boolean
  isSample: boolean
  updatedAt: Date
}

export type Credential = {
  id: number
  group: string
  title: string
  description: string
  file: { url: string; title: string } | null
  images: MediaItem[]
}

export type Settings = {
  brandName: string
  legalName: string
  tagline: string
  footerAbout: string
  contactPerson: string
  phone: string
  email: string
  whatsapp: string
  wechatId: string
  wechatQr: MediaItem | null
  city: string
  address: string
  businessHours: string
  logo: MediaItem | null
  shareImage: MediaItem | null
  enquiryRecipients: string
  showPendingPlaceholders: boolean
}
