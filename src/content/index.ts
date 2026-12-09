import type { Locale } from '@/i18n/config'

import { pagesEn } from './pages.en'
import { pagesZh } from './pages.zh'
import type { PageContent } from './types'

const byLocale: Record<Locale, Record<string, PageContent>> = { en: pagesEn, zh: pagesZh }

export function getPage(slug: string, locale: Locale): PageContent | null {
  return byLocale[locale]?.[slug] ?? pagesEn[slug] ?? null
}

export const pageSlugs = Object.keys(pagesEn)
