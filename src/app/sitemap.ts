import type { MetadataRoute } from 'next'

import { localeTags, locales } from '@/i18n/config'
import { pageSlugs } from '@/content'
import { findProducts, getCategories } from '@/lib/data'
import { siteUrl } from '@/lib/utils'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = []
  const add = (path: string, priority: number, lastModified?: Date) => {
    const languages = Object.fromEntries(locales.map((l) => [localeTags[l], `${siteUrl}/${l}${path}`]))
    for (const locale of locales) {
      entries.push({
        url: `${siteUrl}/${locale}${path}`,
        lastModified,
        priority,
        alternates: { languages },
      })
    }
  }

  try {
    const [categories, products] = await Promise.all([getCategories('en'), findProducts('en', { limit: 5000 })])
    add('', 1)
    for (const slug of pageSlugs) {
      if (slug === 'home') continue
      add(`/${slug}`, slug === 'products' ? 0.9 : 0.7)
    }
    for (const c of categories) add(`/products/${c.slug}`, 0.8, c.updatedAt)
    for (const p of products) {
      const c = p.category
      if (c) add(`/products/${c.slug}/${p.slug}`, 0.6, p.updatedAt)
    }
  } catch {
    add('', 1)
  }
  return entries
}
