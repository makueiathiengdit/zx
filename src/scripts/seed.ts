/**
 * First-time setup: creates the first admin user (from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD),
 * the site settings and the product categories from the brief. Safe to run again: existing data is kept.
 *   pnpm seed
 */
import { count } from 'drizzle-orm'

import { db, pool } from '@/db'
import { runMigrations } from '@/db/migrate'
import { categories, settings, users } from '@/db/schema'
import { hashPassword, passwordProblem } from '@/lib/password'

import { categories as seedCategories, settings as seedSettings } from './seed-data'

await runMigrations()

const [{ n: userCount }] = await db.select({ n: count() }).from(users)
if (userCount === 0) {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD || ''
  if (!email || passwordProblem(password)) {
    console.error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (10+ characters) to create the first admin user.')
    process.exitCode = 1
  } else {
    await db.insert(users).values({ email, name: 'Administrator', passwordHash: await hashPassword(password) })
    console.log(`Admin user created: ${email}`)
  }
} else {
  console.log(`Admin users already exist (${userCount}); none created.`)
}

const inserted = await db.insert(settings).values({ id: 1, data: seedSettings }).onConflictDoNothing().returning()
console.log(inserted.length ? 'Site settings created.' : 'Site settings already exist; kept.')

const rows = await db
  .insert(categories)
  .values(
    seedCategories.map((c, i) => ({
      slug: c.slug,
      title: c.title,
      icon: c.icon,
      summary: c.summary,
      intro: c.intro,
      productTypes: c.types,
      specLabels: c.specs || [],
      showOnHome: Boolean(c.home),
      zh: c.zh,
      sortOrder: (i + 1) * 10,
    })),
  )
  .onConflictDoNothing({ target: categories.slug })
  .returning({ slug: categories.slug })
console.log(`Categories: ${rows.length} created, ${seedCategories.length - rows.length} already existed.`)

await pool.end()
