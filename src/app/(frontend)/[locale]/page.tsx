import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageView, pageDescription } from '@/components/PageView'
import { getPage } from '@/content'
import { isLocale } from '@/i18n/config'
import { getSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const page = getPage('home', locale)
  return buildMetadata({
    locale,
    path: '',
    title: page?.meta?.title || null,
    description: page?.meta?.description || pageDescription(page),
    settings: await getSettings(locale),
  })
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <PageView slug="home" locale={locale} />
}
