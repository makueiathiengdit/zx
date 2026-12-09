import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageView, pageDescription } from '@/components/PageView'
import { getPage, pageSlugs } from '@/content'
import { isLocale, locales } from '@/i18n/config'
import { getSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'
import { staticParams } from '@/lib/utils'

// "home" is served at /{locale}; "products" holds the catalogue header (served by /products).
const RESERVED = ['home', 'products']

type Props = { params: Promise<{ locale: string; slug: string }> }

// Not `dynamicParams = false`: Docker builds skip pre-rendering (no database at build time), so pages must be
// allowed to render on first request. Unknown slugs still 404 via notFound() in PageView.

export function generateStaticParams() {
  return staticParams(() =>
    locales.flatMap((locale) => pageSlugs.filter((s) => !RESERVED.includes(s)).map((slug) => ({ locale, slug }))),
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const page = getPage(slug, locale)
  if (!page) return {}
  return buildMetadata({
    locale,
    path: `/${slug}`,
    title: page.meta?.title || page.title,
    description: page.meta?.description || pageDescription(page),
    settings: await getSettings(locale),
  })
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale) || RESERVED.includes(slug)) notFound()
  return <PageView slug={slug} locale={locale} />
}
