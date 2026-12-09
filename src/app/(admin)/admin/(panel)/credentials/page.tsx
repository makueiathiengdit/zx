import { asc } from 'drizzle-orm'
import Link from 'next/link'

import { Flash, PageHead, StatusPill } from '@/components/admin/ui'
import { db } from '@/db'
import { credentialGroups, credentials } from '@/db/schema'

export const metadata = { title: 'Credentials' }

export default async function CredentialsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const rows = await db.select().from(credentials).orderBy(asc(credentials.sortOrder), asc(credentials.title))
  const groupLabel = new Map<string, string>(credentialGroups.map((g) => [g.value, g.label]))
  return (
    <>
      <PageHead
        title="Corporate credentials"
        description="Evidence shown on the Corporate Credentials page. Only published items appear; groups without items show a “being verified” placeholder."
        actions={
          <Link href="/admin/credentials/new" className="abtn btn-primary">
            Add credential
          </Link>
        }
      />
      <Flash params={await searchParams} messages={{ deleted: 'Credential deleted.' }} />
      <section className="panel flush">
        {rows.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Group</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link href={`/admin/credentials/${c.id}`}>
                      <strong>{c.title}</strong>
                    </Link>
                  </td>
                  <td>{groupLabel.get(c.group) || c.group}</td>
                  <td>
                    <StatusPill status={c.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">No credentials yet. Add them once the documents have been verified.</p>
        )}
      </section>
    </>
  )
}
