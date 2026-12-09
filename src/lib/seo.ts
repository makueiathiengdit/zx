import type { Metadata } from 'next'

import { localeTags, locales, type Locale } from '@/i18n/config'
import type { MediaItem, Settings } from '@/lib/types'
import { siteUrl } from '@/lib/utils'

type MetaInput = {
  locale: Locale
  /** Path without the language prefix, e.g. "/about" or "" for the homepage. */
  path: string
  title?: string | null
  description?: string | null
  image?: MediaItem | null
  settings: Settings
  noIndex?: boolean
}

export function buildMetadata({ locale, path, title, description, image, settings, noIndex }: MetaInput): Metadata {
  const brand = settings.brandName || 'ZX Global Technology'
  // Add the brand unless the page title already contains it (the home page title starts with it).
  const fullTitle = title
    ? title.includes(brand)
      ? title
      : `${title} | ${brand}`
    : `${brand} | ${settings.tagline || ''}`.replace(/ \| $/, '')
  const img = image || settings.shareImage
  const imageUrl = img?.url ? (img.url.startsWith('http') ? img.url : `${siteUrl}${img.url}`) : `${siteUrl}/og-default.png`
  const languages: Record<string, string> = {}
  for (const l of locales) languages[localeTags[l]] = `${siteUrl}/${l}${path}`
  languages['x-default'] = `${siteUrl}/en${path}`

  return {
    title: fullTitle,
    description: description || undefined,
    alternates: { canonical: `${siteUrl}/${locale}${path}`, languages },
    openGraph: {
      type: 'website',
      siteName: brand,
      title: fullTitle,
      description: description || undefined,
      url: `${siteUrl}/${locale}${path}`,
      locale: localeTags[locale].replace('-', '_'),
      images: [{ url: imageUrl, width: img?.width || 1200, height: img?.height || 630, alt: img?.alt || brand }],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description: description || undefined, images: [imageUrl] },
    robots: noIndex ? { index: false, follow: true } : undefined,
  }
}
