import 'server-only'

import { createHash, randomBytes } from 'crypto'

import { and, eq, gt, lt } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'

import { db } from '@/db'
import { sessions, users, type User } from '@/db/schema'

export { hashPassword, passwordProblem, verifyPassword } from './password'

export const SESSION_COOKIE = 'zx_admin'
const SESSION_DAYS = 7

/* ---------- Sessions ---------- */

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export async function createSession(userId: number) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
  await db.insert(sessions).values({ id: hashToken(token), userId, expiresAt })
  // Housekeeping: drop expired sessions.
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()))
  const jar = await cookies()
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && !process.env.INSECURE_COOKIES,
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  })
}

export async function destroySession() {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (token) await db.delete(sessions).where(eq(sessions.id, hashToken(token)))
  jar.delete(SESSION_COOKIE)
}

/** The signed-in admin for this request, or null. */
export const getCurrentUser = cache(async (): Promise<Omit<User, 'passwordHash'> | null> => {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (!token) return null
  const rows = await db
    .select({ id: users.id, email: users.email, name: users.name, createdAt: users.createdAt, updatedAt: users.updatedAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1)
  return rows[0] ?? null
})

/** Use at the top of every admin page and server action. */
export async function requireUser() {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')
  return user
}

/* ---------- Login rate limiting (per server instance) ---------- */

const attempts = new Map<string, number[]>()

export function tooManyAttempts(key: string, limit = 5, windowMs = 15 * 60 * 1000) {
  const now = Date.now()
  const recent = (attempts.get(key) || []).filter((t) => now - t < windowMs)
  attempts.set(key, recent)
  return recent.length >= limit
}

export function recordFailedAttempt(key: string) {
  const list = attempts.get(key) || []
  list.push(Date.now())
  attempts.set(key, list)
  if (attempts.size > 10000) attempts.clear()
}

export function clearAttempts(key: string) {
  attempts.delete(key)
}
