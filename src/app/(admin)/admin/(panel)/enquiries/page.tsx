import { and, count, desc, eq, ilike, or, type SQL } from 'drizzle-orm'
import Link from 'next/link'

import { Flash, PageHead, Pagination, StatusPill, formatDate } from '@/components/admin/ui'
import { db } from '@/db'
import { enquiries, enquiryStatuses } from '@/db/schema'

export const metadata = { title: 'Enquiries' }

const PER_PAGE = 50

type Search = { status?: string; q?: string; page?: string; deleted?: string }

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const status = enquiryStatuses.find((s) => s === params.status)
  const q = (params.q || '').trim()
  const page = Math.max(1, Number(params.page) || 1)

  const filters: SQL[] = []
  if (status) filters.push(eq(enquiries.status, status))
  if (q) {
    const like = `%${q}%`
    filters.push(
      or(
        ilike(enquiries.company, like),
        ilike(enquiries.name, like),
        ilike(enquiries.email, like),
        ilike(enquiries.reference, like),
        ilike(enquiries.product, like),
        ilike(enquiries.country, like),
      )!,
    )
  }
  const where = filters.length ? and(...filters) : undefined
  const [rows, [{ n }]] = await Promise.all([
    db
      .select()
      .from(enquiries)
      .where(where)
      .orderBy(desc(enquiries.createdAt))
      .limit(PER_PAGE)
      .offset((page - 1) * PER_PAGE),
    db.select({ n: count() }).from(enquiries).where(where),
  ])
  const href = (p: Partial<Search>) => {
    const sp = new URLSearchParams()
    const merged = { status, q, ...p }
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, String(v))
    const s = sp.toString()
    return `/admin/enquiries${s ? `?${s}` : ''}`
  }

  return (
    <>
      <PageHead title="Enquiries" description="Quotation requests submitted on the website." />
      <Flash params={params} messages={{ deleted: 'Enquiry deleted.' }} />
      <div className="toolbar">
        <nav className="tabs" aria-label="Filter by status">
          <Link href={href({ status: undefined, page: undefined })} aria-current={!status ? 'page' : undefined}>
            All
          </Link>
          {enquiryStatuses.map((s) => (
            <Link key={s} href={href({ status: s, page: undefined })} aria-current={status === s ? 'page' : undefined}>
              {s.replace('-', ' ')}
            </Link>
          ))}
        </nav>
        <form className="search" action="/admin/enquiries">
          {status && <input type="hidden" name="status" value={status} />}
          <input type="search" name="q" defaultValue={q} placeholder="Search company, email, reference…" aria-label="Search" />
          <button type="submit" className="abtn btn-ghost btn-sm">
            Search
          </button>
        </form>
      </div>
      <section className="panel flush">
        {rows.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>Received</th>
                <th>Reference</th>
                <th>Company / contact</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className={e.status === 'new' ? 'is-new' : undefined}>
                  <td className="nowrap">{formatDate(e.createdAt)}</td>
                  <td className="nowrap">
                    <Link href={`/admin/enquiries/${e.id}`}>{e.reference}</Link>
                  </td>
                  <td>
                    <strong>{e.company}</strong> <span className="muted">· {e.country}</span>
                    <small className="block muted">
                      {e.name} · {e.email}
                    </small>
                  </td>
                  <td>{[e.product, e.model].filter(Boolean).join(' · ') || e.category || '—'}</td>
                  <td>{e.quantity}</td>
                  <td>
                    <StatusPill status={e.status} />
                    {e.attachmentFile && <small className="block muted">📎 attachment</small>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">No enquiries match.</p>
        )}
      </section>
      <Pagination page={page} pages={Math.ceil(n / PER_PAGE)} href={(p) => href({ page: String(p) })} />
    </>
  )
}
