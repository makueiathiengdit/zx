import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'

import { AdminForm } from '@/components/admin/AdminForm'
import { CategoryForm } from '@/components/admin/CategoryForm'
import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Flash, PageHead } from '@/components/admin/ui'
import { db } from '@/db'
import { categories, media } from '@/db/schema'
import { deleteCategory, saveCategory } from '@/lib/admin/catalogue-actions'
import { toMediaItem } from '@/lib/data'

export const metadata = { title: 'Edit category' }

export default async function EditCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string>>
}) {
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const [category] = await db.select().from(categories).where(eq(categories.id, id)).limit(1)
  if (!category) notFound()
  const [img] = category.imageId ? await db.select().from(media).where(eq(media.id, category.imageId)).limit(1) : []
  return (
    <>
      <PageHead
        title={category.title}
        back={{ href: '/admin/categories', label: 'Categories' }}
        actions={
          <a href={`/en/products/${category.slug}`} target="_blank" rel="noopener noreferrer" className="abtn btn-ghost">
            View on website ↗
          </a>
        }
      />
      <Flash params={await searchParams} messages={{ saved: 'Category saved.' }} />
      <CategoryForm
        key={category.updatedAt.getTime()}
        action={saveCategory.bind(null, category.id)}
        category={category}
        image={img ? toMediaItem(img) : null}
      />
      <section className="panel danger-zone">
        <AdminForm action={deleteCategory.bind(null, category.id)}>
          <ConfirmButton message={`Delete the category “${category.title}”?`}>Delete category</ConfirmButton>
        </AdminForm>
      </section>
    </>
  )
}
