/** Runs once when the server starts: bring the database schema up to date. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  if (process.env.SKIP_DB_MIGRATE === '1') return
  const { runMigrations } = await import('./db/migrate')
  try {
    await runMigrations()
    console.log('[db] migrations up to date')
  } catch (err) {
    console.error('[db] migration failed', err)
    throw err
  }
}
