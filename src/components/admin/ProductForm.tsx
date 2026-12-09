import { AdminForm } from '@/components/admin/AdminForm'
import { Area, Check, Grid, Section, Select, Text } from '@/components/admin/fields'
import { SpecsField } from '@/components/admin/SpecsField'
import type { CategoryRow, DocumentRow, MediaRow, ProductRow } from '@/db/schema'
import { specText, type FormState } from '@/lib/admin/form'

const docKinds = [
  { value: 'datasheet', label: 'Datasheet' },
  { value: 'manual', label: 'User manual' },
  { value: 'certificate', label: 'Certificate' },
  { value: 'other', label: 'Other document' },
]

export function ProductForm({
  action,
  product,
  categories,
  images,
  documents,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>
  product: ProductRow | null
  categories: CategoryRow[]
  images: MediaRow[]
  documents: DocumentRow[]
}) {
  const p = product
  const zh = p?.zh || {}
  const c = p?.commercial || {}
  const docRows = [...(p?.documents || []), { documentId: 0, kind: 'datasheet' as const }, { documentId: 0, kind: 'manual' as const }]
  const templates = Object.fromEntries(categories.map((cat) => [String(cat.id), cat.specLabels]))

  return (
    <AdminForm action={action} className="product-form">
      <div className="form-layout">
        <div>
          <Section title="Basics">
            <Grid>
              <Text label="Product name" name="name" required defaultValue={p?.name} maxLength={200} />
              <Text label="Model number" name="model" defaultValue={p?.model} hint="Only real model numbers. Leave empty if not confirmed." />
              <Select
                label="Category"
                name="categoryId"
                required
                defaultValue={p?.categoryId}
                options={[{ value: '', label: 'Choose…' }, ...categories.map((cat) => ({ value: cat.id, label: cat.title }))]}
              />
              <Text label="URL slug" name="slug" defaultValue={p?.slug} hint="Created from the name if left empty." />
            </Grid>
            <Area label="Short summary" name="summary" defaultValue={p?.summary} rows={2} hint="One or two sentences for product cards and search results." />
            <Area label="Overview" name="overview" defaultValue={p?.overview} rows={6} hint="Separate paragraphs with an empty line." />
            <Area label="Key specs (badges)" name="keySpecs" defaultValue={p?.keySpecs.join('\n')} rows={4} hint="One per line, up to 6, e.g. “Wi-Fi 6”." />
            <Grid>
              <Area label="Features" name="features" defaultValue={p?.features.join('\n')} rows={6} hint="One per line." />
              <Area label="Use cases" name="useCases" defaultValue={p?.useCases.join('\n')} rows={6} hint="One per line." />
            </Grid>
            <Text label="Intended buyer" name="intendedBuyer" defaultValue={p?.intendedBuyer} hint="e.g. Telecom operators, distributors, enterprise IT." />
          </Section>

          <Section title="Technical specifications" description="One per line as “Label: Value”. Rows without a value are hidden on the website.">
            <SpecsField name="specs" defaultValue={specText(p?.specs)} templates={templates} />
          </Section>

          <Section title="Commercial information" description="Leave empty when not confirmed. Never publish prices or stock here.">
            <Grid>
              <Text label="MOQ" name="moq" defaultValue={c.moq} />
              <Text label="Lead time" name="leadTime" defaultValue={c.leadTime} />
              <Text label="Branding / OEM" name="branding" defaultValue={c.branding} />
              <Text label="Samples" name="samples" defaultValue={c.samples} />
              <Text label="Warranty" name="warranty" defaultValue={c.warranty} />
            </Grid>
          </Section>

          <Section title="Documents" description="Datasheets, manuals and certificates shown on the product page.">
            <input type="hidden" name="docRows" value={docRows.length} />
            {docRows.map((d, i) => (
              <div className="doc-row" key={i}>
                <select name={`doc_${i}`} defaultValue={d.documentId || ''} aria-label={`Document ${i + 1}`}>
                  <option value="">— none —</option>
                  {documents.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.title} ({doc.originalName})
                    </option>
                  ))}
                </select>
                <select name={`docKind_${i}`} defaultValue={d.kind} aria-label="Type">
                  {docKinds.map((k) => (
                    <option key={k.value} value={k.value}>
                      {k.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <div className="doc-upload">
              <p className="label">Or upload a new document</p>
              <Grid cols={3}>
                <div className="field">
                  <label htmlFor="newDocument">File</label>
                  <input id="newDocument" name="newDocument" type="file" accept=".pdf,.doc,.docx,.xlsx,.png,.jpg,.jpeg,.webp,.zip" />
                </div>
                <Text label="Title" name="newDocumentTitle" />
                <Select label="Type" name="newDocumentKind" defaultValue="datasheet" options={docKinds} />
              </Grid>
            </div>
          </Section>

          <details className="form-section translation" open={Boolean(zh.name)}>
            <summary>
              <h2>Chinese translation (中文)</h2>
              <span className="muted">Optional. Empty fields fall back to English on the Chinese site.</span>
            </summary>
            <Grid>
              <Text label="名称 Name" name="zh_name" defaultValue={zh.name} />
              <Text label="适用客户 Intended buyer" name="zh_intendedBuyer" defaultValue={zh.intendedBuyer} />
            </Grid>
            <Area label="简介 Summary" name="zh_summary" defaultValue={zh.summary} rows={2} />
            <Area label="概述 Overview" name="zh_overview" defaultValue={zh.overview} rows={5} />
            <Grid cols={3}>
              <Area label="关键参数 Key specs" name="zh_keySpecs" defaultValue={zh.keySpecs?.join('\n')} rows={4} />
              <Area label="功能 Features" name="zh_features" defaultValue={zh.features?.join('\n')} rows={4} />
              <Area label="应用 Use cases" name="zh_useCases" defaultValue={zh.useCases?.join('\n')} rows={4} />
            </Grid>
            <Area label="技术参数 Specifications (Label: Value)" name="zh_specs" defaultValue={specText(zh.specs)} rows={5} mono />
          </details>
        </div>

        <aside className="form-side">
          <Section title="Publishing">
            <Select
              label="Status"
              name="status"
              defaultValue={p?.status || 'draft'}
              options={[
                { value: 'draft', label: 'Draft (hidden)' },
                { value: 'published', label: 'Published' },
              ]}
            />
            <Check label="Featured on home page" name="featured" defaultChecked={p?.featured} />
            <Check label="Sample product" name="isSample" defaultChecked={p?.isSample} hint="Shows a “Sample” badge. Untick for real products." />
            <button type="submit" className="abtn btn-primary btn-block">
              {p ? 'Save changes' : 'Create product'}
            </button>
          </Section>

          <Section title="Images" description="The main image is shown first. Square product shots on white work best.">
            {images.length > 0 && (
              <ul className="image-pick">
                {images.map((img, i) => (
                  <li key={img.id}>
                    <input type="hidden" name="imageIds" value={img.id} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/uploads/images/${img.variants.thumb?.file || img.file}`} alt={img.alt} />
                    <label className="inline-check">
                      <input type="radio" name="mainImage" value={img.id} defaultChecked={i === 0} /> Main
                    </label>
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
              <small>JPG, PNG or WebP, up to 15 MB each. Resized and converted automatically.</small>
            </div>
          </Section>
        </aside>
      </div>
    </AdminForm>
  )
}
