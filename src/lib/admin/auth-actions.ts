'use server'

import { count, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { db } from '@/db'
import { sessions, users } from '@/db/schema'
import {
  clearAttempts,
  createSession,
  destroySession,
  hashPassword,
  passwordProblem,
  recordFailedAttempt,
  requireUser,
  tooManyAttempts,
  verifyPassword,
} from '@/lib/auth'

import { str, type FormState } from './form'

// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = 'scrypt$00000000000000000000000000000000$' + '0'.repeat(128)

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, 'email', 200).toLowerCase()
  const password = typeof fd.get('password') === 'string' ? String(fd.get('password')) : ''
  const h = await headers()
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'local'
  const key = `${ip}|${email}`

  if (tooManyAttempts(key) || tooManyAttempts(ip, 20)) {
    return { error: 'Too many failed attempts. Wait 15 minutes and try again.' }
  }
  const [user] = email ? await db.select().from(users).where(eq(users.email, email)).limit(1) : []
  const ok = await verifyPassword(password, user?.passwordHash || DUMMY_HASH)
  if (!user || !ok) {
    recordFailedAttempt(key)
    recordFailedAttempt(ip)
    return { error: 'Email or password is incorrect.' }
  }
  clearAttempts(key)
  await createSession(user.id)
  const next = str(fd, 'next')
  redirect(next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin')
}

export async function logout() {
  await destroySession()
  redirect('/admin/login')
}

export async function addUser(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser()
  const email = str(fd, 'email', 200).toLowerCase()
  const name = str(fd, 'name', 100)
  const password = String(fd.get('password') || '')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Enter a valid email address.' }
  const problem = passwordProblem(password)
  if (problem) return { error: problem }
  const [exists] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
  if (exists) return { error: 'A user with this email already exists.' }
  await db.insert(users).values({ email, name: name || null, passwordHash: await hashPassword(password) })
  redirect('/admin/users?saved=1')
}

export async function deleteUser(id: number, _prev: FormState, _fd: FormData): Promise<FormState> {
  const me = await requireUser()
  if (me.id === id) return { error: 'You cannot delete your own account.' }
  const [{ n }] = await db.select({ n: count() }).from(users)
  if (n <= 1) return { error: 'At least one admin user must remain.' }
  await db.delete(users).where(eq(users.id, id))
  redirect('/admin/users?deleted=1')
}

export async function changePassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const me = await requireUser()
  const current = String(fd.get('current') || '')
  const next = String(fd.get('password') || '')
  const confirm = String(fd.get('confirm') || '')
  const [user] = await db.select().from(users).where(eq(users.id, me.id)).limit(1)
  if (!user || !(await verifyPassword(current, user.passwordHash))) return { error: 'Current password is incorrect.' }
  const problem = passwordProblem(next)
  if (problem) return { error: problem }
  if (next !== confirm) return { error: 'The new passwords do not match.' }
  await db.update(users).set({ passwordHash: await hashPassword(next) }).where(eq(users.id, me.id))
  // Sign out every other device; this browser gets a fresh session.
  await db.delete(sessions).where(eq(sessions.userId, me.id))
  await createSession(me.id)
  return { ok: 'Password changed. Other devices have been signed out.' }
}
