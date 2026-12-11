import Link from 'next/link'

import { productTypeImage } from '@/content/category-images'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { Category, Product } from '@/lib/types'

import { cx } from '@/lib/utils'

import { Icon } from './Icon'
import { MediaImage } from './ui'

/** Clean product card: large image, category label, name, short summary, "view details" link. */
export function ProductCard({ product, locale, dict }: { product: Product; locale: Locale; dict: Dictionary }) {
  const category = product.category
  const href = `/${locale}/products/${category?.slug ?? 'all'}/${product.slug}`
  const image = product.images[0]
  return (
    <article className="product-card">
      <div className="product-card-media">
        {image ? (
          <MediaImage media={image} size="card" sizes="(max-width: 520px) 90vw, (max-width: 1180px) 45vw, 360px" />
        ) : (
          <Icon name={category?.icon || 'package'} size={64} />
        )}
        {product.isSample && <span className="sample-badge product-card-badge">{dict.product.sample}</span>}
      </div>
      <div className="product-card-body">
        {category?.title && <p className="product-card-category">{category.title}</p>}
        <h3 className="product-card-title">
          <Link href={href}>{product.name}</Link>
        </h3>
        {product.summary && <p className="product-card-summary">{product.summary}</p>}
        <span className="product-card-btn" aria-hidden="true">
          {dict.cta.viewProduct}
          <span className="card-arrow">→</span>
        </span>
      </div>
    </article>
  )
}

/** A product type from the category's sourcing list, shown when no individual products are published. */
export function SourcingTypeCard({
  name,
  category,
  locale,
  dict,
}: {
  name: string
  category: Category
  locale: Locale
  dict: Dictionary
}) {
  const params = new URLSearchParams({ category: category.slug, product: name })
  const image = productTypeImage(category.slug, name)
  return (
    <article className={cx('type-card', image && 'has-image')}>
      {image ? (
        <span className="type-card-media">
          {/* eslint-disable-next-line @next/next/no-img-element -- static image from /public */}
          <img src={image} alt={name} loading="lazy" decoding="async" />
        </span>
      ) : (
        <span className="type-card-icon">
          <Icon name={category.icon || 'package'} size={24} />
        </span>
      )}
      <div className="type-card-body">
        <h3>{name}</h3>
        <Link href={`/${locale}/contact?${params.toString()}#enquiry`} className="btn-link">
          {dict.cta.requestType} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}
