import { asc } from 'drizzle-orm'

import { AdminForm } from '@/components/admin/AdminForm'
import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Grid, Text } from '@/components/admin/fields'
import { Flash, PageHead, formatDate } from '@/components/admin/ui'
import { db } from '@/db'
import { users } from '@/db/schema'
import { addUser, changePassword, deleteUser } from '@/lib/admin/auth-actions'
import { requireUser } from '@/lib/auth'

export const metadata = { title: 'Users' }

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const me = await requireUser()
  const rows = await db
    .select({ id: users.id, email: users.email, name: users.name, createdAt: users.createdAt })
    .from(users)
    .orderBy(asc(users.createdAt))
  return (
    <>
      <PageHead title="Users" description="Everyone listed here can sign in and change all content." />
      <Flash params={await searchParams} messages={{ saved: 'User added.', deleted: 'User deleted.' }} />
      <section className="panel flush">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Added</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td>
                  {u.name || '—'} {u.id === me.id && <span className="pill">you</span>}
                </td>
                <td>{u.email}</td>
                <td className="nowrap">{formatDate(u.createdAt)}</td>
                <td>
                  {u.id !== me.id && (
                    <AdminForm action={deleteUser.bind(null, u.id)} className="compact">
                      <ConfirmButton message={`Remove ${u.email}? They will no longer be able to sign in.`} className="btn-link-danger">
                        Remove
                      </ConfirmButton>
                    </AdminForm>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <div className="two-col">
        <section className="panel">
          <h2>Add user</h2>
          <AdminForm action={addUser}>
            <Text label="Name" name="name" />
            <Text label="Email" name="email" type="email" required />
            <Text label="Password" name="password" type="password" required hint="At least 10 characters. Share it securely." />
            <button type="submit" className="abtn btn-primary">
              Add user
            </button>
          </AdminForm>
        </section>
        <section className="panel">
          <h2>Change your password</h2>
          <AdminForm action={changePassword}>
            <Text label="Current password" name="current" type="password" required />
            <Grid>
              <Text label="New password" name="password" type="password" required />
              <Text label="Repeat new password" name="confirm" type="password" required />
            </Grid>
            <button type="submit" className="abtn btn-primary">
              Change password
            </button>
          </AdminForm>
        </section>
      </div>
    </>
  )
}
