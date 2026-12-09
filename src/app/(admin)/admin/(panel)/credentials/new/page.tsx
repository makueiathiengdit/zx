import { desc } from 'drizzle-orm'

import { CredentialForm } from '@/components/admin/CredentialForm'
import { PageHead } from '@/components/admin/ui'
import { db } from '@/db'
import { documents } from '@/db/schema'
import { saveCredential } from '@/lib/admin/content-actions'

export const metadata = { title: 'New credential' }

export default async function NewCredentialPage() {
  const docs = await db.select().from(documents).orderBy(desc(documents.createdAt))
  return (
    <>
      <PageHead title="New credential" back={{ href: '/admin/credentials', label: 'Credentials' }} />
      <CredentialForm action={saveCredential.bind(null, null)} credential={null} documents={docs} images={[]} />
    </>
  )
}
