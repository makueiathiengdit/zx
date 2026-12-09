/**
 * Adds clearly-marked SAMPLE products (with generated illustrations) so the catalogue can be reviewed
 * before real products are supplied. Remove them all before launch:
 *   pnpm seed:samples            add the samples (skips any that already exist)
 *   pnpm seed:samples --remove   delete every sample product and its images
 */
import { eq, inArray } from 'drizzle-orm'

import { db, pool } from '@/db'
import { categories, products } from '@/db/schema'
import { slugify } from '@/lib/utils'
import { deleteImage, saveImage } from '@/lib/uploads'

import { productSvg } from './sample-images'
import { sampleProducts } from './sample-products'

if (process.argv.includes('--remove')) {
  const rows = await db.select().from(products).where(eq(products.isSample, true))
  for (const p of rows) {
    await db.delete(products).where(eq(products.id, p.id))
    for (const id of p.imageIds) await deleteImage(id)
  }
  console.log(`Removed ${rows.length} sample products.`)
} else {
  const cats = await db.select({ id: categories.id, slug: categories.slug }).from(categories)
  const catId = new Map(cats.map((c) => [c.slug, c.id]))
  const existing = new Set(
    (await db.select({ slug: products.slug }).from(products).where(inArray(products.slug, sampleProducts.map((p) => slugify(p.name))))).map(
      (r) => r.slug,
    ),
  )
  let created = 0
  for (const p of sampleProducts) {
    const slug = slugify(p.name)
    const categoryId = catId.get(p.category)
    if (existing.has(slug)) continue
    if (!categoryId) {
      console.warn(`Skipped "${p.name}": category "${p.category}" not found (run pnpm seed first).`)
      continue
    }
    const image = await saveImage(Buffer.from(productSvg(p.shape)), {
      alt: `${p.name} (sample illustration)`,
      note: 'Generated sample illustration. Replace with real product photography.',
      originalName: slug,
    })
    await db.insert(products).values({
      slug,
      status: 'published',
      name: p.name,
      model: p.model,
      categoryId,
      imageIds: [image.id],
      summary: p.summary,
      overview: p.overview,
      keySpecs: p.keySpecs,
      features: p.features,
      useCases: p.useCases,
      intendedBuyer: p.intendedBuyer,
      specs: Object.entries(p.specs).map(([label, value]) => ({ label, value })),
      commercial: p.commercial || {},
      featured: Boolean(p.featured),
      isSample: true,
    })
    created++
  }
  console.log(`Sample products: ${created} created, ${existing.size} already existed.`)
}

await pool.end()
