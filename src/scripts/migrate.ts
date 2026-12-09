/** Applies pending database migrations (also runs automatically when the server starts). */
import { pool } from '@/db'
import { runMigrations } from '@/db/migrate'

await runMigrations()
console.log('Migrations applied.')
await pool.end()
