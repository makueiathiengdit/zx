import type { Locale } from '@/i18n/config'

import type { MediaItem } from './types'

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Subdomain the admin is served from (e.g. admin.zxglobaltech.com); unset, the admin stays at <site>/admin. Server only. */
export const adminHost = process.env.ADMIN_HOST?.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '') || ''

/** Base URL for links into the admin, e.g. in notification emails. */
export const adminUrl = adminHost ? `https://${adminHost}` : siteUrl

/** Prefix internal links with the current language. */
export function localizeHref(href: string, locale: Locale): string {
  if (!href) return `/${locale}`
  if (/^(https?:|mailto:|tel:|#)/.test(href)) return href
  if (!href.startsWith('/')) return href
  if (href === '/') return `/${locale}`
  return `/${locale}${href}`
}

export function isMedia(value: unknown): value is MediaItem {
  return Boolean(value && typeof value === 'object' && 'url' in (value as object) && 'sizes' in (value as object))
}

/** "+86 136 0625 7583" → "8613606257583" */
export const digitsOnly = (value: string) => value.replace(/[^\d]/g, '')

export const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ')

export const slugify = (value: string) =>
  value
    .toString()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

/**
 * Pages are pre-rendered at build time when the database is reachable.
 * Set SKIP_BUILD_STATIC=1 (e.g. in a Docker build) to render them on first request instead.
 */
export async function staticParams<T>(fn: () => Promise<T[]> | T[]): Promise<T[]> {
  if (process.env.SKIP_BUILD_STATIC === '1') return []
  try {
    return await fn()
  } catch {
    return []
  }
}
