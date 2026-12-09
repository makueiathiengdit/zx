import { asc, desc } from 'drizzle-orm'

import { ProductForm } from '@/components/admin/ProductForm'
import { PageHead } from '@/components/admin/ui'
import { db } from '@/db'
import { categories, documents } from '@/db/schema'
import { saveProduct } from '@/lib/admin/catalogue-actions'

export const metadata = { title: 'New product' }

export default async function NewProductPage() {
  const [cats, docs] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.title)),
    db.select().from(documents).orderBy(desc(documents.createdAt)),
  ])
  return (
    <>
      <PageHead title="New product" back={{ href: '/admin/products', label: 'Products' }} />
      <ProductForm action={saveProduct.bind(null, null)} product={null} categories={cats} images={[]} documents={docs} />
    </>
  )
}
