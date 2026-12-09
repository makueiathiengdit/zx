import { and, asc, desc, eq, ilike, inArray, or, type SQL } from 'drizzle-orm'
import Link from 'next/link'

import { Flash, PageHead, StatusPill } from '@/components/admin/ui'
import { db } from '@/db'
import { categories, media, products } from '@/db/schema'

export const metadata = { title: 'Products' }

type Search = { q?: string; category?: string; status?: string; deleted?: string }

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const q = (params.q || '').trim()
  const categoryId = Number(params.category) || undefined
  const status = params.status === 'draft' || params.status === 'published' ? params.status : undefined

  const filters: SQL[] = []
  if (q) filters.push(or(ilike(products.name, `%${q}%`), ilike(products.model, `%${q}%`))!)
  if (categoryId) filters.push(eq(products.categoryId, categoryId))
  if (status) filters.push(eq(products.status, status))

  const [rows, cats] = await Promise.all([
    db
      .select()
      .from(products)
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(products.updatedAt)),
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.title)),
  ])
  const catName = new Map(cats.map((c) => [c.id, c.title]))
  const thumbIds = rows.map((r) => r.imageIds[0]).filter(Boolean)
  const thumbs = thumbIds.length ? await db.select().from(media).where(inArray(media.id, thumbIds)) : []
  const thumb = new Map(thumbs.map((m) => [m.id, `/uploads/images/${m.variants.thumb?.file || m.file}`]))

  return (
    <>
      <PageHead
        title="Products"
        description={`${rows.length} product${rows.length === 1 ? '' : 's'}`}
        actions={
          <Link href="/admin/products/new" className="abtn btn-primary">
            Add product
          </Link>
        }
      />
      <Flash params={params} messages={{ deleted: 'Product deleted.' }} />
      <form className="toolbar filters" action="/admin/products">
        <input type="search" name="q" defaultValue={q} placeholder="Search name or model…" aria-label="Search" />
        <select name="category" defaultValue={categoryId || ''} aria-label="Category">
          <option value="">All categories</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status || ''} aria-label="Status">
          <option value="">Any status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <button type="submit" className="abtn btn-ghost btn-sm">
          Filter
        </button>
      </form>
      <section className="panel flush">
        {rows.length ? (
          <table className="table">
            <thead>
              <tr>
                <th aria-label="Image" />
                <th>Product</th>
                <th>Category</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className="thumb-cell">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {thumb.get(p.imageIds[0]) ? <img src={thumb.get(p.imageIds[0])} alt="" /> : <span className="no-img" />}
                  </td>
                  <td>
                    <Link href={`/admin/products/${p.id}`}>
                      <strong>{p.name}</strong>
                    </Link>
                    <small className="block muted">
                      {p.model || 'No model'}
                      {p.featured && ' · Featured'}
                    </small>
                  </td>
                  <td>{catName.get(p.categoryId)}</td>
                  <td>
                    <StatusPill status={p.status} />
                    {p.isSample && <span className="pill pill-sample">sample</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">No products found.</p>
        )}
      </section>
    </>
  )
}
