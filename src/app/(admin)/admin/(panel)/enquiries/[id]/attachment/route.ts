import { eq } from 'drizzle-orm'

import { db } from '@/db'
import { enquiries } from '@/db/schema'
import { getCurrentUser } from '@/lib/auth'
import { readPrivateAttachment } from '@/lib/uploads'

/** Downloads an enquiry attachment. Signed-in admins only; always as a download, never inline. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentUser())) return new Response('Forbidden', { status: 403 })
  const id = Number((await params).id)
  if (!Number.isInteger(id)) return new Response('Not found', { status: 404 })
  const [e] = await db.select().from(enquiries).where(eq(enquiries.id, id)).limit(1)
  if (!e?.attachmentFile) return new Response('Not found', { status: 404 })
  try {
    const body = await readPrivateAttachment(e.attachmentFile)
    const name = (e.attachmentName || e.attachmentFile).replace(/[^\w.\-]+/g, '_')
    return new Response(new Uint8Array(body), {
      headers: {
        'Content-Type': e.attachmentMime || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${name}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
