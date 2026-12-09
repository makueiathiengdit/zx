import { asc, count, eq } from 'drizzle-orm'
import Link from 'next/link'

import { Flash, PageHead } from '@/components/admin/ui'
import { db } from '@/db'
import { categories, products } from '@/db/schema'

export const metadata = { title: 'Categories' }

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const rows = await db
    .select({
      id: categories.id,
      title: categories.title,
      slug: categories.slug,
      sortOrder: categories.sortOrder,
      showOnHome: categories.showOnHome,
      products: count(products.id),
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.title))
  return (
    <>
      <PageHead
        title="Categories"
        actions={
          <Link href="/admin/categories/new" className="abtn btn-primary">
            Add category
          </Link>
        }
      />
      <Flash params={await searchParams} messages={{ deleted: 'Category deleted.' }} />
      <section className="panel flush">
        <table className="table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Category</th>
              <th>Products</th>
              <th>Home page</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td>{c.sortOrder}</td>
                <td>
                  <Link href={`/admin/categories/${c.id}`}>
                    <strong>{c.title}</strong>
                  </Link>
                  <small className="block muted">/products/{c.slug}</small>
                </td>
                <td>
                  <Link href={`/admin/products?category=${c.id}`}>{c.products}</Link>
                </td>
                <td>{c.showOnHome ? 'Yes' : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
