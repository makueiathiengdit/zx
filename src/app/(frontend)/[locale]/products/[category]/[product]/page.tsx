import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'

import { Icon } from '@/components/Icon'
import { ProductCard } from '@/components/ProductCard'
import { Breadcrumbs, MediaImage } from '@/components/ui'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { findProducts, getProduct, getSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'
import { siteUrl } from '@/lib/utils'

type Props = { params: Promise<{ locale: string; category: string; product: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, category, product: slug } = await params
  if (!isLocale(locale)) return {}
  const [product, settings] = await Promise.all([getProduct(slug, locale), getSettings(locale)])
  if (!product) return {}
  return buildMetadata({
    locale,
    path: `/products/${category}/${slug}`,
    title: [product.name, product.model].filter(Boolean).join(' · '),
    description: product.summary,
    image: product.images[0],
    settings,
  })
}

export default async function ProductPage({ params }: Props) {
  const { locale, category: categorySlug, product: slug } = await params
  if (!isLocale(locale)) notFound()
  const product = await getProduct(slug, locale)
  if (!product) notFound()
  const category = product.category
  if (category && category.slug !== categorySlug) {
    permanentRedirect(`/${locale}/products/${category.slug}/${product.slug}`)
  }

  const dict = getDictionary(locale)
  const t = dict.product
  const images = product.images
  const specs = product.specs.filter((s) => s.value && s.value.trim())
  const c = product.commercial
  const commercial = (
    [
      ['moq', t.moq, c.moq],
      ['branding', t.branding, c.branding],
      ['samples', t.samples, c.samples],
      ['leadTime', t.leadTime, c.leadTime],
      ['warranty', t.warranty, c.warranty],
    ] as const
  ).filter(([, , v]) => v)
  const docs = product.documents
  const related = category ? await findProducts(locale, { categoryId: category.id, excludeId: product.id, limit: 4 }) : []

  const quoteParams = new URLSearchParams({
    category: category?.slug || '',
    product: product.name,
    ...(product.model ? { model: product.model } : {}),
  })
  const quoteHref = `/${locale}/contact?${quoteParams.toString()}#enquiry`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    ...(product.model ? { model: product.model, mpn: product.model } : {}),
    ...(product.summary ? { description: product.summary } : {}),
    ...(category ? { category: category.title } : {}),
    ...(images[0]?.url ? { image: images.map((i) => `${siteUrl}${i.url}`) } : {}),
  }

  return (
    <>
      <section className="product-hero">
        <div className="container">
          <Breadcrumbs
            label={dict.catalogue.breadcrumb}
            items={[
              { href: `/${locale}`, label: dict.nav.home },
              { href: `/${locale}/products`, label: dict.nav.products },
              ...(category ? [{ href: `/${locale}/products/${category.slug}`, label: category.title }] : []),
              { label: product.name },
            ]}
          />
          <div className="product-top">
            <div className="product-gallery" aria-label={t.gallery}>
              {images.length ? (
                <>
                  <div className="product-gallery-main">
                    <MediaImage media={images[0]} size="large" priority />
                  </div>
                  {images.length > 1 && (
                    <ul className="product-gallery-thumbs">
                      {images.slice(1, 5).map((img) => (
                        <li key={img.id}>
                          <MediaImage media={img} size="thumb" />
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <div className="product-gallery-main is-empty">
                  <Icon name={category?.icon || 'package'} size={120} />
                </div>
              )}
            </div>

            <div className="product-summary">
              {category && <p className="eyebrow">{category.title}</p>}
              {product.isSample && (
                <p className="sample-note" role="note">
                  <span className="sample-badge">{t.sample}</span> {t.sampleNote}
                </p>
              )}
              <h1 className="product-title">{product.name}</h1>
              {product.model && (
                <p className="product-model">
                  {dict.catalogue.model}: <strong>{product.model}</strong>
                </p>
              )}
              {product.summary && <p className="product-lead">{product.summary}</p>}
              {product.keySpecs.length ? (
                <ul className="key-specs">
                  {product.keySpecs.map((k) => (
                    <li key={k}>
                      <Icon name="check" size={18} /> {k}
                    </li>
                  ))}
                </ul>
              ) : null}
              {product.intendedBuyer && (
                <p className="product-buyer">
                  <strong>{t.intendedBuyer}:</strong> {product.intendedBuyer}
                </p>
              )}
              <div className="btn-row">
                <Link href={quoteHref} className="btn btn-primary btn-lg">
                  {dict.cta.quoteProduct}
                </Link>
                {docs[0] && (
                  <a href={docs[0].url} className="btn btn-outline" target="_blank" rel="noopener noreferrer">
                    {t.docKinds[docs[0].kind || 'other']}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container product-body">
          <div className="product-main">
            {(product.overview || product.features.length > 0 || product.useCases.length > 0) && (
              <div className="product-section">
                <h2>{t.overview}</h2>
                {product.overview && (
                  <div className="prose">
                    {product.overview
                      .split(/\n+/)
                      .map((para) => para.trim())
                      .filter(Boolean)
                      .map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                  </div>
                )}
                <div className="two-lists">
                  {product.features.length ? (
                    <div>
                      <h3>{t.features}</h3>
                      <ul className="tick-list">
                        {product.features.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {product.useCases.length ? (
                    <div>
                      <h3>{t.useCases}</h3>
                      <ul className="tick-list">
                        {product.useCases.map((u) => (
                          <li key={u}>{u}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </div>
            )}

            {specs.length > 0 && (
              <div className="product-section">
                <h2>{t.specs}</h2>
                <table className="spec-table">
                  <tbody>
                    {specs.map((s, i) => (
                      <tr key={i}>
                        <th scope="row">{s.label}</th>
                        <td>{s.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <aside className="product-side">
            {commercial.length > 0 && (
              <div className="side-card">
                <h2>{t.commercial}</h2>
                <dl className="side-list">
                  {commercial.map(([key, label, value]) => (
                    <div key={key}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            {docs.length > 0 && (
              <div className="side-card">
                <h2>{t.documents}</h2>
                <ul className="doc-list">
                  {docs.map((d, i) => (
                    <li key={i}>
                      <a href={d.url} target="_blank" rel="noopener noreferrer">
                        <Icon name="documents" size={20} />
                        <span>
                          <strong>{d.title}</strong>
                          <small>{t.docKinds[d.kind || 'other']}</small>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="side-card side-card-dark">
              <h2>{t.quoteTitle}</h2>
              <p>{t.quoteText}</p>
              <Link href={quoteHref} className="btn btn-primary btn-block">
                {dict.cta.quoteProduct}
              </Link>
              <p className="side-note">{t.commercialNote}</p>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section tone-grey">
          <div className="container">
            <h2 className="section-title">{t.related}</h2>
            <ul className="product-grid product-grid-4">
              {related.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} locale={locale} dict={dict} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </>
  )
}
