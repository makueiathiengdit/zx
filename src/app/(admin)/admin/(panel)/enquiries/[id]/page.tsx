import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'

import { AdminForm } from '@/components/admin/AdminForm'
import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Area, Select } from '@/components/admin/fields'
import { PageHead, StatusPill, formatDate } from '@/components/admin/ui'
import { db } from '@/db'
import { enquiries, enquiryStatuses } from '@/db/schema'
import { deleteEnquiry, updateEnquiry } from '@/lib/admin/enquiry-actions'

export const metadata = { title: 'Enquiry' }

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const [e] = await db.select().from(enquiries).where(eq(enquiries.id, id)).limit(1)
  if (!e) notFound()

  const rows: [string, React.ReactNode][] = [
    ['Company', e.company],
    ['Country', e.country],
    ['Contact person', e.name],
    ['Email', <a key="m" href={`mailto:${e.email}?subject=${encodeURIComponent(`Your quotation request ${e.reference}`)}`}>{e.email}</a>],
    ['Phone / WhatsApp', e.phone],
    ['Category', e.category],
    ['Product', e.product],
    ['Model', e.model],
    ['Quantity', e.quantity],
    ['Specifications', e.specifications],
    ['Branding / OEM', e.branding],
    ['Destination', e.destination],
    ['Delivery terms', e.incoterm],
    ['Delivery requirements', e.delivery],
  ]

  return (
    <>
      <PageHead
        title={`${e.company} — ${e.reference}`}
        back={{ href: '/admin/enquiries', label: 'Enquiries' }}
        description={
          <>
            Received {formatDate(e.createdAt)} · <StatusPill status={e.status} /> · email notification:{' '}
            {e.emailStatus === 'sent'
              ? 'sent'
              : e.emailStatus === 'failed'
                ? 'failed (check SMTP settings)'
                : e.emailStatus === 'smtp-off'
                  ? 'not sent (SMTP not configured)'
                  : 'no recipient set'}
          </>
        }
      />
      <div className="two-col">
        <section className="panel">
          <h2>Request</h2>
          <dl className="details">
            {rows
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            {e.attachmentFile && (
              <div>
                <dt>Attachment</dt>
                <dd>
                  <a href={`/admin/enquiries/${e.id}/attachment`}>{e.attachmentName || 'Download'}</a>
                  <small className="block muted">Private file. Only signed-in admins can open it.</small>
                </dd>
              </div>
            )}
            <div>
              <dt>Language / page</dt>
              <dd>
                {e.locale} · {e.sourcePage || '—'}
              </dd>
            </div>
          </dl>
        </section>
        <div>
          <section className="panel">
            <h2>Follow-up</h2>
            <AdminForm action={updateEnquiry.bind(null, e.id)}>
              <Select
                label="Status"
                name="status"
                defaultValue={e.status}
                options={enquiryStatuses.map((s) => ({ value: s, label: s.replace('-', ' ') }))}
              />
              <Area label="Internal notes" name="notes" defaultValue={e.notes} rows={8} hint="Only visible in the admin." />
              <button type="submit" className="abtn btn-primary">
                Save
              </button>
            </AdminForm>
          </section>
          <section className="panel">
            <h2>Reply</h2>
            <p>
              <a
                className="abtn btn-ghost"
                href={`mailto:${e.email}?subject=${encodeURIComponent(`Your quotation request ${e.reference}`)}`}
              >
                Reply by email
              </a>
            </p>
          </section>
          <section className="panel danger-zone">
            <AdminForm action={deleteEnquiry.bind(null, e.id)}>
              <ConfirmButton message="Delete this enquiry and its attachment permanently?">Delete enquiry</ConfirmButton>
            </AdminForm>
          </section>
        </div>
      </div>
    </>
  )
}
