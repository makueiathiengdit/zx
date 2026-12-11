import Link from 'next/link'

import { categoryImages, isScenePhoto } from '@/content/category-images'
import type { Locale } from '@/i18n/config'
import type { Category } from '@/lib/types'
import { cx } from '@/lib/utils'

import { Icon } from './Icon'
import { MediaImage } from './ui'

/**
 * Category card: product photo on a light panel, then title, summary and a "view category" link.
 * Image: the one uploaded in the admin, else /public via src/content/category-images.ts, else the icon.
 */
export function CategoryPromoCard({
  category: c,
  locale,
  label,
  sizes = '(max-width: 620px) 80vw, (max-width: 1080px) 50vw, 25vw',
}: {
  category: Category
  locale: Locale
  label: string
  sizes?: string
}) {
  const publicImage = categoryImages[c.slug]
  return (
    <Link
      href={`/${locale}/products/${c.slug}`}
      className={cx(
        'promo-card',
        !c.image && !publicImage && 'no-media',
        !c.image && publicImage && isScenePhoto(publicImage) && 'has-photo',
      )}
    >
      <span className="promo-card-media" aria-hidden="true">
        {c.image ? (
          <MediaImage media={c.image} size="card" sizes={sizes} />
        ) : publicImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={publicImage} alt="" loading="lazy" decoding="async" />
        ) : (
          <Icon name={c.icon} size={72} />
        )}
      </span>
      <span className="promo-card-body">
        <span className="promo-card-title">{c.title}</span>
        {c.summary && <span className="promo-card-text">{c.summary}</span>}
        <span className="promo-card-btn">
          {label}
          <span className="card-arrow" aria-hidden="true">
            →
          </span>
        </span>
      </span>
    </Link>
  )
}
