import { AdminForm } from '@/components/admin/AdminForm'
import { Area, Grid, Section, Select, Text } from '@/components/admin/fields'
import { credentialGroups, type CredentialRow, type DocumentRow, type MediaRow } from '@/db/schema'
import type { FormState } from '@/lib/admin/form'

export function CredentialForm({
  action,
  credential,
  documents,
  images,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>
  credential: CredentialRow | null
  documents: DocumentRow[]
  images: MediaRow[]
}) {
  const c = credential
  const zh = c?.zh || {}
  return (
    <AdminForm action={action}>
      <div className="form-layout">
        <div>
          <Section title="Credential">
            <Grid>
              <Select
                label="Group"
                name="group"
                required
                defaultValue={c?.group}
                options={[{ value: '', label: 'Choose…' }, ...credentialGroups.map((g) => ({ value: g.value, label: g.label }))]}
              />
              <Text label="Title" name="title" required defaultValue={c?.title} />
            </Grid>
            <Area label="Description" name="description" defaultValue={c?.description} rows={3} />
          </Section>
          <Section title="Evidence" description="Business licence scans, certificates, partner documents. Upload only documents you are authorised to publish.">
            <Select
              label="Document from library"
              name="documentId"
              defaultValue={c?.documentId}
              options={[{ value: '', label: '— none —' }, ...documents.map((d) => ({ value: d.id, label: `${d.title} (${d.originalName})` }))]}
            />
            <div className="field">
              <label htmlFor="newDocument">Or upload a document</label>
              <input id="newDocument" name="newDocument" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" />
            </div>
            {c?.documentId && (
              <label className="inline-check">
                <input type="checkbox" name="documentRemove" /> Remove the document from this credential
              </label>
            )}
            {images.length > 0 && (
              <ul className="image-pick">
                {images.map((img) => (
                  <li key={img.id}>
                    <input type="hidden" name="imageIds" value={img.id} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/uploads/images/${img.variants.thumb?.file || img.file}`} alt={img.alt} />
                    <label className="inline-check">
                      <input type="checkbox" name="removeImage" value={img.id} /> Remove
                    </label>
                  </li>
                ))}
              </ul>
            )}
            <div className="field">
              <label htmlFor="newImages">Add images</label>
              <input id="newImages" name="newImages" type="file" multiple accept="image/jpeg,image/png,image/webp" />
            </div>
          </Section>
          <details className="form-section translation" open={Boolean(zh.title)}>
            <summary>
              <h2>Chinese translation (中文)</h2>
              <span className="muted">Optional.</span>
            </summary>
            <Text label="标题 Title" name="zh_title" defaultValue={zh.title} />
            <Area label="说明 Description" name="zh_description" defaultValue={zh.description} rows={3} />
          </details>
        </div>
        <aside className="form-side">
          <Section title="Publishing">
            <Select
              label="Status"
              name="status"
              defaultValue={c?.status || 'draft'}
              options={[
                { value: 'draft', label: 'Draft (hidden)' },
                { value: 'published', label: 'Published' },
              ]}
            />
            <Area
              label="Verification record (internal)"
              name="verification"
              defaultValue={c?.verification}
              rows={4}
              hint="Required to publish: who checked the original, when, and who approved publishing it."
            />
            <Text label="Sort order" name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 100} />
            <button type="submit" className="abtn btn-primary btn-block">
              {c ? 'Save changes' : 'Create credential'}
            </button>
          </Section>
        </aside>
      </div>
    </AdminForm>
  )
}
