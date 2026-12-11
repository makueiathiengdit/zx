import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Icon } from '@/components/Icon'
import { categoryImages, isScenePhoto } from '@/content/category-images'
import { ProductCard, SourcingTypeCard } from '@/components/ProductCard'
import { Breadcrumbs, MediaImage } from '@/components/ui'
import { isLocale, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { findProducts, getCategories, getCategory, getSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'
import { staticParams } from '@/lib/utils'

type Props = { params: Promise<{ locale: string; category: string }> }

export function generateStaticParams() {
  return staticParams(async () => {
    const categories = await getCategories('en')
    return locales.flatMap((locale) => categories.map((c) => ({ locale, category: c.slug })))
  })
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, category: slug } = await params
  if (!isLocale(locale)) return {}
  const [category, settings] = await Promise.all([getCategory(slug, locale), getSettings(locale)])
  if (!category) return {}
  return buildMetadata({
    locale,
    path: `/products/${slug}`,
    title: category.title,
    description: category.intro || category.summary,
    image: category.image,
    settings,
  })
}

export default async function CategoryPage({ params }: Props) {
  const { locale, category: slug } = await params
  if (!isLocale(locale)) notFound()
  const category = await getCategory(slug, locale)
  if (!category) notFound()

  const dict = getDictionary(locale)
  const t = dict.catalogue
  const [products, categories] = await Promise.all([
    findProducts(locale, { categoryId: category.id }),
    getCategories(locale),
  ])
  const coverImage = categoryImages[category.slug]
  const quoteHref = `/${locale}/contact?${new URLSearchParams({ category: category.slug }).toString()}#enquiry`

  return (
    <>
      <section className="hero hero-page hero-compact has-visual">
        <div className="hero-bg" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <Breadcrumbs
              label={t.breadcrumb}
              items={[
                { href: `/${locale}`, label: dict.nav.home },
                { href: `/${locale}/products`, label: dict.nav.products },
                { label: category.title },
              ]}
            />
            <h1 className="hero-title">{category.title}</h1>
            {(category.intro || category.summary) && <p className="hero-lead">{category.intro || category.summary}</p>}
            <div className="btn-row">
              <Link href={quoteHref} className="btn btn-primary">
                {dict.cta.quote}
              </Link>
              <Link href={`/${locale}/products`} className="btn btn-outline-light">
                {dict.cta.allProducts}
              </Link>
            </div>
          </div>
          <div className="hero-visual hero-visual-icon">
            {category.image ? (
              <MediaImage media={category.image} size="card" priority />
            ) : coverImage && isScenePhoto(coverImage) ? (
              // eslint-disable-next-line @next/next/no-img-element -- static image from /public
              <img src={coverImage} alt={category.title} className="hero-cover" fetchPriority="high" />
            ) : (
              <span className="hero-icon-badge">
                <Icon name={category.icon} size={96} />
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {products.length > 0 && (
            <>
              <h2 className="catalogue-heading">{t.productsHeading}</h2>
              <ul className="product-grid product-grid-4">
                {products.map((p) => (
                  <li key={p.id}>
                    <ProductCard product={p} locale={locale} dict={dict} />
                  </li>
                ))}
              </ul>
            </>
          )}

          {category.productTypes.length ? (
            <div className={products.length ? 'mt-xl' : undefined}>
              <h2 className="catalogue-heading">{t.typesHeading}</h2>
              <p className="catalogue-sub">{t.typesIntro}</p>
              <ul className="type-grid">
                {category.productTypes.map((name) => (
                  <li key={name}>
                    <SourcingTypeCard name={name} category={category} locale={locale} dict={dict} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="banner tone-dark banner-compact">
            <div className="banner-copy">
              <h2 className="banner-title">{t.categoryEnquiry}</h2>
              <p className="banner-text">{t.categoryEnquiryText}</p>
            </div>
            <div className="btn-row">
              <Link href={quoteHref} className="btn btn-primary btn-lg">
                {dict.cta.quote}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section tone-grey section-tight">
        <div className="container">
          <ul className="chip-nav">
            {categories
              .filter((c) => c.id !== category.id)
              .map((c) => (
                <li key={c.id}>
                  <Link href={`/${locale}/products/${c.slug}`}>
                    <Icon name={c.icon} size={18} /> {c.title}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </>
  )
}
