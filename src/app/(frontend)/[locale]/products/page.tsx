import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { CatalogueFilters } from '@/components/CatalogueFilters'
import { CategoryPromoCard } from '@/components/CategoryPromoCard'
import { Icon } from '@/components/Icon'
import { ProductCard, SourcingTypeCard } from '@/components/ProductCard'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getPage } from '@/content'
import { findProducts, getCategories, getSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'

// Search and filters come from the query string, so this page is rendered per request.
export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string; category?: string }>
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { q, category } = await searchParams
  const [page, settings] = [getPage('products', locale), await getSettings(locale)]
  const hero = page?.layout?.find((b) => b.blockType === 'hero')
  return buildMetadata({
    locale,
    path: '/products',
    title: page?.meta?.title || page?.title || getDictionary(locale).nav.products,
    description: page?.meta?.description || (hero?.blockType === 'hero' ? hero.lead : undefined),
    settings,
    noIndex: Boolean(q || category), // filtered result pages are not indexed
  })
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const sp = await searchParams
  const q = (sp.q || '').trim().slice(0, 80)
  const activeSlug = sp.category || undefined

  const dict = getDictionary(locale)
  const t = dict.catalogue
  const page = getPage('products', locale)
  const [settings, categories] = await Promise.all([getSettings(locale), getCategories(locale)])
  const active = activeSlug ? categories.find((c) => c.slug === activeSlug) : undefined
  const products = await findProducts(locale, { q: q || undefined, categoryId: active?.id })

  // Product types (sourcing options) that match the search, so the catalogue is useful before products are published.
  const needle = q.toLowerCase()
  const scoped = active ? [active] : categories
  const types = scoped.flatMap((c) =>
    c.productTypes
      .filter((name) => !needle || name.toLowerCase().includes(needle) || c.title.toLowerCase().includes(needle))
      .map((name, i) => ({ id: i, name, category: c })),
  )
  const filtering = Boolean(q || active)
  const total = products.length + (filtering ? types.length : 0)

  return (
    <>
      <RenderBlocks blocks={page?.layout} ctx={{ locale, dict, settings }} />
      {!page && <h1 className="sr-only">{dict.nav.products}</h1>}

      <section className="section catalogue">
        <div className="container catalogue-layout">
          <CatalogueFilters locale={locale} dict={dict} categories={categories} q={q} activeCategory={active?.slug} />

          <div className="catalogue-main" aria-live="polite">
            {filtering && (
              <div className="results-bar">
                <p>
                  <strong>{t.results(total)}</strong>
                  {q && <> · “{q}”</>}
                  {active && <> · {active.title}</>}
                </p>
                <Link href={`/${locale}/products`} className="btn-link">
                  {t.clear}
                </Link>
              </div>
            )}

            {products.length > 0 && (
              <>
                <h2 className="catalogue-heading">{t.productsHeading}</h2>
                <ul className="product-grid">
                  {products.map((p) => (
                    <li key={p.id}>
                      <ProductCard product={p} locale={locale} dict={dict} />
                    </li>
                  ))}
                </ul>
              </>
            )}

            {filtering ? (
              types.length > 0 && (
                <>
                  <h2 className="catalogue-heading">{t.typesHeading}</h2>
                  <p className="catalogue-sub">{t.typesIntro}</p>
                  <ul className="type-grid">
                    {types.map((tp) => (
                      <li key={`${tp.category.id}-${tp.id}`}>
                        <SourcingTypeCard
                          name={tp.name}
                          category={tp.category}
                          locale={locale}
                          dict={dict}
                        />
                      </li>
                    ))}
                  </ul>
                </>
              )
            ) : (
              <>
                <h2 className="catalogue-heading">{t.filterLabel}</h2>
                <ul className="category-grid cols-3">
                  {categories.map((c) => (
                    <li key={c.id}>
                      <CategoryPromoCard
                        category={c}
                        locale={locale}
                        label={dict.cta.viewCategory}
                        sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 300px"
                      />
                    </li>
                  ))}
                </ul>
              </>
            )}

            {filtering && total === 0 && (
              <div className="empty-state">
                <Icon name="sourcing" size={28} />
                <p>{t.noResults}</p>
                <Link
                  href={`/${locale}/contact?${new URLSearchParams({ product: q, category: active?.slug || '' }).toString()}#enquiry`}
                  className="btn btn-primary"
                >
                  {dict.cta.quote}
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
