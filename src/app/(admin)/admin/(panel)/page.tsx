import { count, desc, eq } from 'drizzle-orm'
import Link from 'next/link'

import { PageHead, StatusPill, formatDate } from '@/components/admin/ui'
import { db } from '@/db'
import { categories, credentials, enquiries, products } from '@/db/schema'

export const metadata = { title: 'Dashboard' }

export default async function Dashboard() {
  const countWhere = async (q: Promise<{ n: number }[]>) => (await q)[0].n
  const [newEnq, allEnq, published, drafts, samples, cats, creds, recent] = await Promise.all([
    countWhere(db.select({ n: count() }).from(enquiries).where(eq(enquiries.status, 'new'))),
    countWhere(db.select({ n: count() }).from(enquiries)),
    countWhere(db.select({ n: count() }).from(products).where(eq(products.status, 'published'))),
    countWhere(db.select({ n: count() }).from(products).where(eq(products.status, 'draft'))),
    countWhere(db.select({ n: count() }).from(products).where(eq(products.isSample, true))),
    countWhere(db.select({ n: count() }).from(categories)),
    countWhere(db.select({ n: count() }).from(credentials).where(eq(credentials.status, 'published'))),
    db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(6),
  ])

  return (
    <>
      <PageHead title="Dashboard" description="Overview of enquiries and catalogue content." />
      {samples > 0 && (
        <p className="alert alert-warn">
          <strong>{samples} sample products</strong> are in the catalogue. They are placeholders: delete them (or run{' '}
          <code>pnpm seed:samples --remove</code>) before launch.
        </p>
      )}
      <div className="stats">
        <Link href="/admin/enquiries?status=new" className="stat">
          <strong>{newEnq}</strong>
          <span>New enquiries</span>
        </Link>
        <Link href="/admin/enquiries" className="stat">
          <strong>{allEnq}</strong>
          <span>All enquiries</span>
        </Link>
        <Link href="/admin/products?status=published" className="stat">
          <strong>{published}</strong>
          <span>Published products</span>
        </Link>
        <Link href="/admin/products?status=draft" className="stat">
          <strong>{drafts}</strong>
          <span>Draft products</span>
        </Link>
        <Link href="/admin/categories" className="stat">
          <strong>{cats}</strong>
          <span>Categories</span>
        </Link>
        <Link href="/admin/credentials" className="stat">
          <strong>{creds}</strong>
          <span>Published credentials</span>
        </Link>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Latest enquiries</h2>
          <Link href="/admin/enquiries">View all →</Link>
        </div>
        {recent.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>Received</th>
                <th>Company</th>
                <th>Product</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((e) => (
                <tr key={e.id}>
                  <td className="nowrap">{formatDate(e.createdAt)}</td>
                  <td>
                    <Link href={`/admin/enquiries/${e.id}`}>{e.company}</Link>
                    <small className="block muted">{e.country}</small>
                  </td>
                  <td>{[e.product, e.model].filter(Boolean).join(' · ') || e.category || '—'}</td>
                  <td>
                    <StatusPill status={e.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">No enquiries yet. Quotation requests from the website appear here.</p>
        )}
      </section>

      <section className="panel">
        <h2>Quick actions</h2>
        <div className="btn-row">
          <Link href="/admin/products/new" className="abtn btn-primary">
            Add product
          </Link>
          <Link href="/admin/media" className="abtn btn-ghost">
            Upload images
          </Link>
          <Link href="/admin/settings" className="abtn btn-ghost">
            Edit contact details
          </Link>
        </div>
        <p className="muted small">
          Page texts (Home, About, OEM &amp; ODM…) live in the code: <code>src/content/pages.en.ts</code> and{' '}
          <code>pages.zh.ts</code>.
        </p>
      </section>
    </>
  )
}
