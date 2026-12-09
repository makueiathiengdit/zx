import { desc } from 'drizzle-orm'

import { AdminForm } from '@/components/admin/AdminForm'
import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Grid, Text } from '@/components/admin/fields'
import { Flash, PageHead, formatDate, formatSize } from '@/components/admin/ui'
import { db } from '@/db'
import { documents } from '@/db/schema'
import { deleteDocument, updateDocument, uploadDocument } from '@/lib/admin/content-actions'

export const metadata = { title: 'Documents' }

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const rows = await db.select().from(documents).orderBy(desc(documents.createdAt))
  return (
    <>
      <PageHead title="Documents" description="Public downloads: datasheets, manuals, certificates. Anyone with the link can open these files." />
      <Flash params={await searchParams} messages={{ uploaded: 'Document uploaded.', deleted: 'Document deleted.' }} />
      <section className="panel">
        <h2>Upload</h2>
        <AdminForm action={uploadDocument}>
          <Grid>
            <div className="field">
              <label htmlFor="file">File</label>
              <input id="file" name="file" type="file" required accept=".pdf,.doc,.docx,.xlsx,.png,.jpg,.jpeg,.webp,.zip" />
              <small>PDF, Word, Excel, image or ZIP, up to 25 MB.</small>
            </div>
            <Text label="Title" name="title" hint="Shown to visitors. Defaults to the file name." />
          </Grid>
          <button type="submit" className="abtn btn-primary">
            Upload
          </button>
        </AdminForm>
      </section>
      <section className="panel flush">
        {rows.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>File</th>
                <th>Uploaded</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id}>
                  <td>
                    <AdminForm action={updateDocument.bind(null, d.id)} className="compact inline">
                      <input name="title" defaultValue={d.title} aria-label="Title" required />
                      <button type="submit" className="abtn btn-ghost btn-sm">
                        Save
                      </button>
                    </AdminForm>
                  </td>
                  <td>
                    <a href={`/uploads/docs/${d.file}`} target="_blank" rel="noopener noreferrer">
                      {d.originalName}
                    </a>
                    <small className="block muted">{formatSize(d.size)}</small>
                  </td>
                  <td className="nowrap">{formatDate(d.createdAt)}</td>
                  <td>
                    <AdminForm action={deleteDocument.bind(null, d.id)} className="compact">
                      <ConfirmButton message={`Delete “${d.title}”? It will be removed from products using it.`} className="btn-link-danger">
                        Delete
                      </ConfirmButton>
                    </AdminForm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">No documents yet.</p>
        )}
      </section>
    </>
  )
}
