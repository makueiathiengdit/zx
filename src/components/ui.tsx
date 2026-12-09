/* eslint-disable @next/next/no-img-element -- images are pre-resized on upload and served with srcset */
import Link from 'next/link'

import type { LinkItem } from '@/content/types'
import type { Locale } from '@/i18n/config'
import type { MediaItem } from '@/lib/types'
import { cx, localizeHref } from '@/lib/utils'

export function Buttons({
  links,
  locale,
  dark = false,
  className,
}: {
  links?: LinkItem[] | null
  locale: Locale
  dark?: boolean
  className?: string
}) {
  if (!links?.length) return null
  return (
    <div className={cx('btn-row', className)}>
      {links.map((link, i) => {
        const v = link.variant || 'primary'
        const cls =
          v === 'link'
            ? 'btn-link'
            : v === 'secondary'
              ? cx('btn', dark ? 'btn-outline-light' : 'btn-outline')
              : 'btn btn-primary'
        const href = localizeHref(link.href, locale)
        const external = /^https?:/.test(href)
        return (
          <Link
            key={i}
            href={href}
            className={cls}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {link.label}
            {v === 'link' && <span aria-hidden="true"> →</span>}
          </Link>
        )
      })}
    </div>
  )
}

export function SectionHeader({
  eyebrow,
  heading,
  intro,
  align = 'start',
  as: Tag = 'h2',
}: {
  eyebrow?: string | null
  heading?: string | null
  intro?: string | null
  align?: 'start' | 'center'
  as?: 'h1' | 'h2'
}) {
  if (!eyebrow && !heading && !intro) return null
  return (
    <div className={cx('section-header', align === 'center' && 'is-center')}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {heading && <Tag className="section-title">{heading}</Tag>}
      {intro && <p className="section-intro">{intro}</p>}
    </div>
  )
}

/** Responsive image from an uploaded media item (uses the pre-generated sizes). */
export function MediaImage({
  media,
  sizes = '(max-width: 900px) 100vw, 50vw',
  className,
  priority,
  size,
}: {
  media: MediaItem | null | undefined
  sizes?: string
  className?: string
  priority?: boolean
  size?: 'thumb' | 'card' | 'large'
}) {
  if (!media) return null
  if (size === 'thumb' && media.sizes.thumb) {
    const t = media.sizes.thumb
    return (
      <img
        src={t.url}
        alt={media.alt}
        width={t.width}
        height={t.height}
        className={className}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
      />
    )
  }
  const candidates = [media.sizes.card, media.sizes.large, { url: media.url, width: media.width, height: media.height }].filter(
    (c): c is { url: string; width: number; height: number } => !!c,
  )
  const srcSet = candidates.map((c) => `${c.url} ${c.width}w`).join(', ')
  const main = size === 'card' && media.sizes.card ? media.sizes.card : media.sizes.large || { url: media.url, width: media.width, height: media.height }
  return (
    <img
      src={main.url}
      srcSet={srcSet}
      sizes={sizes}
      alt={media.alt}
      width={main.width}
      height={main.height}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
    />
  )
}

export function Breadcrumbs({ items, label }: { items: { href?: string; label: string }[]; label: string }) {
  return (
    <nav aria-label={label} className="breadcrumbs">
      <ol>
        {items.map((item, i) => (
          <li key={i}>
            {item.href && i < items.length - 1 ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
