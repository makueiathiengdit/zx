import { CategoryForm } from '@/components/admin/CategoryForm'
import { PageHead } from '@/components/admin/ui'
import { saveCategory } from '@/lib/admin/catalogue-actions'

export const metadata = { title: 'New category' }

export default function NewCategoryPage() {
  return (
    <>
      <PageHead title="New category" back={{ href: '/admin/categories', label: 'Categories' }} />
      <CategoryForm action={saveCategory.bind(null, null)} category={null} image={null} />
    </>
  )
}
