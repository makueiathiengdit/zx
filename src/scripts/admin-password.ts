/**
 * Emergency access: sets the password of an admin user (creating the user if needed).
 *   pnpm admin:password you@example.com 'a-new-long-password'
 */
import { eq } from 'drizzle-orm'

import { db, pool } from '@/db'
import { sessions, users } from '@/db/schema'
import { hashPassword, passwordProblem } from '@/lib/password'

const [email, password] = process.argv.slice(2)
if (!email || !password) {
  console.error("Usage: pnpm admin:password <email> '<new password>'")
  process.exit(1)
}
const problem = passwordProblem(password)
if (problem) {
  console.error(problem)
  process.exit(1)
}
const normalized = email.trim().toLowerCase()
const passwordHash = await hashPassword(password)
const [user] = await db.select().from(users).where(eq(users.email, normalized)).limit(1)
if (user) {
  await db.update(users).set({ passwordHash }).where(eq(users.id, user.id))
  await db.delete(sessions).where(eq(sessions.userId, user.id))
  console.log(`Password updated for ${normalized}; existing sessions signed out.`)
} else {
  await db.insert(users).values({ email: normalized, name: normalized.split('@')[0], passwordHash })
  console.log(`Admin user created: ${normalized}`)
}
await pool.end()
