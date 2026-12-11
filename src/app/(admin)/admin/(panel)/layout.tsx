import Link from 'next/link'
import { count, eq } from 'drizzle-orm'

import { AdminNav } from '@/components/admin/AdminNav'
import { db } from '@/db'
import { enquiries } from '@/db/schema'
import { logout } from '@/lib/admin/auth-actions'
import { requireUser } from '@/lib/auth'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const [{ n: newEnquiries }] = await db.select({ n: count() }).from(enquiries).where(eq(enquiries.status, 'new'))
  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/admin" className="sidebar-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.png" alt="" className="brand-mark" width={34} height={34} />
          <span>
            ZX Global
            <small>Admin</small>
          </span>
        </Link>
        <AdminNav newEnquiries={newEnquiries} />
        <div className="sidebar-foot">
          <a href="/en" target="_blank" rel="noopener noreferrer" className="sidebar-link">
            View website ↗
          </a>
          <p className="sidebar-user" title={user.email}>
            {user.name || user.email}
          </p>
          <form action={logout}>
            <button type="submit" className="abtn btn-ghost-dark btn-sm">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  )
}
