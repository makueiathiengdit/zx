import { desc } from 'drizzle-orm'

import { AdminForm } from '@/components/admin/AdminForm'
import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Grid, Text } from '@/components/admin/fields'
import { Flash, PageHead, formatDate } from '@/components/admin/ui'
import { db } from '@/db'
import { media } from '@/db/schema'
import { deleteMedia, updateMedia, uploadImages } from '@/lib/admin/content-actions'

export const metadata = { title: 'Images' }

export default async function MediaPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const rows = await db.select().from(media).orderBy(desc(media.createdAt))
  return (
    <>
      <PageHead
        title="Images"
        description="All images stored on the server. Product, category and credential images are usually added from their own forms."
      />
      <Flash params={await searchParams} messages={{ uploaded: '{n} image(s) uploaded.', deleted: 'Image deleted.' }} />
      <section className="panel">
        <h2>Upload</h2>
        <AdminForm action={uploadImages}>
          <Grid cols={3}>
            <div className="field">
              <label htmlFor="files">Images</label>
              <input id="files" name="files" type="file" multiple accept="image/jpeg,image/png,image/webp" required />
            </div>
            <Text label="Alt text" name="alt" hint="Describes the image for search engines and screen readers." />
            <Text label="Source / rights note" name="note" hint="Internal." />
          </Grid>
          <button type="submit" className="abtn btn-primary">
            Upload
          </button>
        </AdminForm>
      </section>
      {rows.length ? (
        <ul className="media-grid">
          {rows.map((m) => (
            <li key={m.id} className="media-card">
              <a href={`/uploads/images/${m.variants.large?.file || m.file}`} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/uploads/images/${m.variants.thumb?.file || m.file}`} alt={m.alt} loading="lazy" />
              </a>
              <p className="muted small">
                {m.width}×{m.height} · {formatDate(m.createdAt)}
              </p>
              <AdminForm action={updateMedia.bind(null, m.id)} className="compact">
                <input name="alt" defaultValue={m.alt} placeholder="Alt text" aria-label="Alt text" />
                <input name="note" defaultValue={m.note || ''} placeholder="Note (internal)" aria-label="Note" />
                <button type="submit" className="abtn btn-ghost btn-sm">
                  Save
                </button>
              </AdminForm>
              <AdminForm action={deleteMedia.bind(null, m.id)} className="compact">
                <ConfirmButton message="Delete this image? It will be removed from any product, credential or setting using it." className="btn-link-danger">
                  Delete
                </ConfirmButton>
              </AdminForm>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">No images yet.</p>
      )}
    </>
  )
}
