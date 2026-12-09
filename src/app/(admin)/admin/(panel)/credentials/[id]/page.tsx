import { desc, eq, inArray } from 'drizzle-orm'
import { notFound } from 'next/navigation'

import { AdminForm } from '@/components/admin/AdminForm'
import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { CredentialForm } from '@/components/admin/CredentialForm'
import { Flash, PageHead } from '@/components/admin/ui'
import { db } from '@/db'
import { credentials, documents, media } from '@/db/schema'
import { deleteCredential, saveCredential } from '@/lib/admin/content-actions'

export const metadata = { title: 'Edit credential' }

export default async function EditCredentialPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string>>
}) {
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const [credential] = await db.select().from(credentials).where(eq(credentials.id, id)).limit(1)
  if (!credential) notFound()
  const [docs, imgs] = await Promise.all([
    db.select().from(documents).orderBy(desc(documents.createdAt)),
    credential.imageIds.length ? db.select().from(media).where(inArray(media.id, credential.imageIds)) : [],
  ])
  const byId = new Map(imgs.map((m) => [m.id, m]))
  return (
    <>
      <PageHead title={credential.title} back={{ href: '/admin/credentials', label: 'Credentials' }} />
      <Flash params={await searchParams} messages={{ saved: 'Credential saved.' }} />
      <CredentialForm
        key={credential.updatedAt.getTime()}
        action={saveCredential.bind(null, credential.id)}
        credential={credential}
        documents={docs}
        images={credential.imageIds.map((i) => byId.get(i)).filter((m) => m !== undefined)}
      />
      <section className="panel danger-zone">
        <AdminForm action={deleteCredential.bind(null, credential.id)}>
          <ConfirmButton message={`Delete “${credential.title}”?`}>Delete credential</ConfirmButton>
        </AdminForm>
      </section>
    </>
  )
}
