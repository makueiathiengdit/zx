import Link from 'next/link'

import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { Category } from '@/lib/types'

import { Icon } from './Icon'

/** Search box + category list. Works without JavaScript (plain GET form and links). */
export function CatalogueFilters({
  locale,
  dict,
  categories,
  q,
  activeCategory,
}: {
  locale: Locale
  dict: Dictionary
  categories: Category[]
  q?: string
  activeCategory?: string
}) {
  const t = dict.catalogue
  const hrefFor = (slug?: string) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (slug) params.set('category', slug)
    const qs = params.toString()
    return `/${locale}/products${qs ? `?${qs}` : ''}`
  }
  return (
    <aside className="catalogue-aside">
      <form action={`/${locale}/products`} method="get" role="search" className="search-box">
        <label htmlFor="catalogue-q" className="sr-only">
          {t.searchLabel}
        </label>
        <Icon name="sourcing" size={20} />
        <input id="catalogue-q" type="search" name="q" defaultValue={q} placeholder={t.searchPlaceholder} maxLength={80} />
        {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
        <button type="submit" className="btn btn-primary btn-sm">
          {t.search}
        </button>
      </form>
      <nav aria-label={t.filterLabel} className="filter-list">
        <p className="filter-title">{t.filterLabel}</p>
        <ul>
          <li>
            <Link href={hrefFor()} aria-current={!activeCategory ? 'true' : undefined}>
              <Icon name="layers" size={18} /> {t.allCategories}
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={hrefFor(c.slug)} aria-current={activeCategory === c.slug ? 'true' : undefined}>
                <Icon name={c.icon} size={18} /> {c.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
