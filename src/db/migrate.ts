import path from 'path'

import { migrate } from 'drizzle-orm/node-postgres/migrator'

import { db } from './index'

/** Applies pending SQL migrations from ./drizzle. Safe to run on every start. */
export async function runMigrations() {
  await migrate(db, { migrationsFolder: path.join(process.cwd(), 'drizzle') })
}
