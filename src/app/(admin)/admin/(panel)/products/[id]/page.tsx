import { asc, desc, eq, inArray } from 'drizzle-orm'
import { notFound } from 'next/navigation'

import { AdminForm } from '@/components/admin/AdminForm'
import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { ProductForm } from '@/components/admin/ProductForm'
import { Flash, PageHead } from '@/components/admin/ui'
import { db } from '@/db'
import { categories, documents, media, products } from '@/db/schema'
import { deleteProduct, saveProduct } from '@/lib/admin/catalogue-actions'

export const metadata = { title: 'Edit product' }

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string>>
}) {
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1)
  if (!product) notFound()
  const [cats, docs, imgs] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.title)),
    db.select().from(documents).orderBy(desc(documents.createdAt)),
    product.imageIds.length ? db.select().from(media).where(inArray(media.id, product.imageIds)) : [],
  ])
  const byId = new Map(imgs.map((m) => [m.id, m]))
  const images = product.imageIds.map((i) => byId.get(i)).filter((m) => m !== undefined)
  const category = cats.find((c) => c.id === product.categoryId)
  const publicUrl = category ? `/en/products/${category.slug}/${product.slug}` : null

  return (
    <>
      <PageHead
        title={product.name}
        back={{ href: '/admin/products', label: 'Products' }}
        actions={
          publicUrl && product.status === 'published' ? (
            <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="abtn btn-ghost">
              View on website ↗
            </a>
          ) : null
        }
      />
      <Flash params={await searchParams} messages={{ saved: 'Product saved.' }} />
      <ProductForm
        key={product.updatedAt.getTime()}
        action={saveProduct.bind(null, product.id)}
        product={product}
        categories={cats}
        images={images}
        documents={docs}
      />
      <section className="panel danger-zone">
        <AdminForm action={deleteProduct.bind(null, product.id)}>
          <ConfirmButton message={`Delete “${product.name}”? This cannot be undone.`}>Delete product</ConfirmButton>
        </AdminForm>
      </section>
    </>
  )
}
