import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

import * as schema from './schema'

// Reuse one connection pool across hot reloads in development.
const globalForDb = globalThis as unknown as { zxPool?: Pool }

const pool =
  globalForDb.zxPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: Number(process.env.DATABASE_POOL_MAX || 10),
  })
if (process.env.NODE_ENV !== 'production') globalForDb.zxPool = pool

export const db = drizzle(pool, { schema })
export { pool, schema }
