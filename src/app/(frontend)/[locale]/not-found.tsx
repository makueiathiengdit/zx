'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'

import { defaultLocale, isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'

export default function NotFound() {
  const params = useParams<{ locale?: string }>()
  const locale = isLocale(params?.locale) ? params.locale : defaultLocale
  const t = getDictionary(locale)
  return (
    <section className="section not-found">
      <div className="container container-narrow">
        <p className="eyebrow">404</p>
        <h1 className="section-title">{t.notFound.title}</h1>
        <p className="section-intro">{t.notFound.text}</p>
        <div className="btn-row">
          <Link href={`/${locale}`} className="btn btn-primary">
            {t.notFound.home}
          </Link>
          <Link href={`/${locale}/products`} className="btn btn-outline">
            {t.cta.explore}
          </Link>
        </div>
      </div>
    </section>
  )
}
