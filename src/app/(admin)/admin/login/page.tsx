import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AdminForm } from '@/components/admin/AdminForm'
import { login } from '@/lib/admin/auth-actions'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'Sign in' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentUser()) redirect('/admin')
  const { next } = await searchParams
  return (
    <main className="login">
      <div className="login-card">
        <p className="login-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.png" alt="" className="brand-mark" width={34} height={34} /> ZX Global Technology
        </p>
        <h1>Admin sign in</h1>
        <AdminForm action={login}>
          <input type="hidden" name="next" value={next || ''} />
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="username" required autoFocus />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
          <button type="submit" className="abtn btn-primary btn-block">
            Sign in
          </button>
        </AdminForm>
        <p className="muted small">Forgot your password? Ask another admin, or run <code>pnpm admin:password</code> on the server.</p>
      </div>
    </main>
  )
}
