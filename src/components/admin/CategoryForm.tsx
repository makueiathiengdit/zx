import { AdminForm } from '@/components/admin/AdminForm'
import { Area, Check, Grid, ImageSlot, Section, Select, Text } from '@/components/admin/fields'
import type { CategoryRow } from '@/db/schema'
import type { FormState } from '@/lib/admin/form'
import { iconOptions } from '@/lib/icons'
import type { MediaItem } from '@/lib/types'

export function CategoryForm({
  action,
  category,
  image,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>
  category: CategoryRow | null
  image: MediaItem | null
}) {
  const c = category
  const zh = c?.zh || {}
  return (
    <AdminForm action={action}>
      <div className="form-layout">
        <div>
          <Section title="Category">
            <Grid>
              <Text label="Title" name="title" required defaultValue={c?.title} />
              <Text label="URL slug" name="slug" defaultValue={c?.slug} hint="Changing it changes the page address." />
            </Grid>
            <Area label="Summary" name="summary" defaultValue={c?.summary} rows={2} hint="Shown on category cards." />
            <Area label="Introduction" name="intro" defaultValue={c?.intro} rows={4} hint="Shown at the top of the category page." />
            <Grid>
              <Area
                label="Product types (sourcing options)"
                name="productTypes"
                defaultValue={c?.productTypes.join('\n')}
                rows={8}
                hint="One per line. Shown as “available on request” options."
              />
              <Area
                label="Specification template"
                name="specLabels"
                defaultValue={c?.specLabels.join('\n')}
                rows={8}
                hint="One label per line. Inserted into new products of this category."
              />
            </Grid>
          </Section>
          <details className="form-section translation" open={Boolean(zh.title)}>
            <summary>
              <h2>Chinese translation (中文)</h2>
              <span className="muted">Optional. Empty fields fall back to English.</span>
            </summary>
            <Text label="标题 Title" name="zh_title" defaultValue={zh.title} />
            <Area label="简介 Summary" name="zh_summary" defaultValue={zh.summary} rows={2} />
            <Area label="介绍 Introduction" name="zh_intro" defaultValue={zh.intro} rows={3} />
            <Area label="产品类型 Product types" name="zh_productTypes" defaultValue={zh.productTypes?.join('\n')} rows={6} />
          </details>
        </div>
        <aside className="form-side">
          <Section title="Display">
            <Select label="Icon" name="icon" defaultValue={c?.icon || 'package'} options={iconOptions.map((i) => ({ value: i, label: i }))} />
            <Text label="Sort order" name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 100} hint="Lower numbers come first." />
            <Check label="Show on home page" name="showOnHome" defaultChecked={c?.showOnHome} />
            <ImageSlot label="Image" name="image" current={image} hint="Optional. The icon is shown when there is no image." />
            <button type="submit" className="abtn btn-primary btn-block">
              {c ? 'Save changes' : 'Create category'}
            </button>
          </Section>
        </aside>
      </div>
    </AdminForm>
  )
}
