'use server'

import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'

import { db } from '@/db'
import { enquiries } from '@/db/schema'
import { isLocale } from '@/i18n/config'
import { getRawSettings } from '@/lib/data'
import { sendMail } from '@/lib/email'
import { savePrivateAttachment, UploadError } from '@/lib/uploads'
import { adminUrl } from '@/lib/utils'

export type EnquiryErrorKey =
  | 'required'
  | 'email'
  | 'consent'
  | 'fileSize'
  | 'fileType'
  | 'tooLong'
  | 'captcha'

export type EnquiryState = {
  status: 'idle' | 'success' | 'error'
  reference?: string
  message?: 'generic' | 'fields' | 'rate' | 'captcha'
  errors?: Record<string, EnquiryErrorKey>
  values?: Record<string, string>
  submissionId?: number
}

const MAX_FILE = 4 * 1024 * 1024
const ALLOWED_TYPES: Record<string, string[]> = {
  'application/pdf': ['pdf'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'application/msword': ['doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
  'application/vnd.ms-excel': ['xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx'],
  'application/zip': ['zip'],
  'application/x-zip-compressed': ['zip'],
}

const FIELDS = {
  company: { required: true, max: 200 },
  country: { required: true, max: 100 },
  name: { required: true, max: 150 },
  email: { required: true, max: 200 },
  phone: { required: false, max: 60 },
  category: { required: false, max: 120 },
  product: { required: false, max: 300 },
  model: { required: false, max: 120 },
  quantity: { required: true, max: 200 },
  specifications: { required: false, max: 5000 },
  branding: { required: false, max: 3000 },
  destination: { required: false, max: 200 },
  incoterm: { required: false, max: 20 },
  delivery: { required: false, max: 3000 },
} as const

type FieldName = keyof typeof FIELDS

/* Best-effort in-memory rate limit (per server instance). Turnstile is the stronger guard. */
const hits = new Map<string, number[]>()
function rateLimited(key: string, limit = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now()
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs)
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > limit
}

async function verifyTurnstile(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true
  if (!token) return false
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    })
    const data = (await res.json()) as { success?: boolean }
    return Boolean(data.success)
  } catch {
    return false
  }
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function makeReference() {
  const d = new Date()
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `ZX-${ymd}-${rand}`
}

export async function submitEnquiry(prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const submissionId = (prev.submissionId ?? 0) + 1
  const values: Record<string, string> = {}
  for (const key of Object.keys(FIELDS) as FieldName[]) {
    const raw = formData.get(key)
    values[key] = typeof raw === 'string' ? raw.trim() : ''
  }

  // Honeypot: real visitors never fill this hidden field. Pretend success to bots.
  if (String(formData.get('website') || '').length > 0) {
    return { status: 'success', reference: makeReference(), submissionId }
  }

  const h = await headers()
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown'

  if (rateLimited(ip)) return { status: 'error', message: 'rate', values, submissionId }

  // Timing check: forms submitted under 3 seconds after loading are almost always automated.
  const started = Number(formData.get('_t') || 0)
  if (started && Date.now() - started < 3000) {
    return { status: 'success', reference: makeReference(), submissionId }
  }

  if (!(await verifyTurnstile(String(formData.get('cf-turnstile-response') || ''), ip))) {
    return { status: 'error', message: 'captcha', errors: { captcha: 'captcha' }, values, submissionId }
  }

  const errors: Record<string, EnquiryErrorKey> = {}
  for (const [key, rule] of Object.entries(FIELDS) as [FieldName, (typeof FIELDS)[FieldName]][]) {
    if (rule.required && !values[key]) errors[key] = 'required'
    else if (values[key].length > rule.max) errors[key] = 'tooLong'
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = 'email'
  if (formData.get('consent') !== 'on') errors.consent = 'consent'

  const file = formData.get('attachment')
  let upload: { data: Buffer; name: string } | null = null
  if (file && typeof file === 'object' && 'size' in file && file.size > 0) {
    const ext = (file.name.split('.').pop() || '').toLowerCase()
    const allowedExt = ALLOWED_TYPES[file.type]
    if (file.size > MAX_FILE) errors.attachment = 'fileSize'
    else if (!allowedExt || !allowedExt.includes(ext)) errors.attachment = 'fileType'
    else {
      const safeName = file.name.slice(-160)
      upload = { data: Buffer.from(await file.arrayBuffer()), name: safeName }
    }
  }

  if (Object.keys(errors).length) return { status: 'error', message: 'fields', errors, values, submissionId }

  const localeRaw = String(formData.get('locale') || 'en')
  const locale = isLocale(localeRaw) ? localeRaw : 'en'
  const sourcePage = String(formData.get('sourcePage') || '').slice(0, 300)
  const reference = makeReference()

  try {
    let attachment: { file: string; mime: string; name: string } | null = null
    if (upload) {
      try {
        attachment = await savePrivateAttachment(upload.data, upload.name)
      } catch (err) {
        // File contents are checked by signature: a disguised or corrupt file is rejected here.
        if (err instanceof UploadError) {
          return { status: 'error', message: 'fields', errors: { attachment: 'fileType' }, values, submissionId }
        }
        throw err
      }
    }

    const [enquiry] = await db
      .insert(enquiries)
      .values({
        reference,
        status: 'new',
        company: values.company,
        country: values.country,
        name: values.name,
        email: values.email,
        phone: values.phone,
        category: values.category,
        product: values.product,
        model: values.model,
        quantity: values.quantity,
        specifications: values.specifications,
        branding: values.branding,
        destination: values.destination,
        incoterm: values.incoterm,
        delivery: values.delivery,
        attachmentFile: attachment?.file ?? null,
        attachmentName: attachment?.name ?? null,
        attachmentMime: attachment?.mime ?? null,
        consent: true,
        locale,
        sourcePage,
      })
      .returning({ id: enquiries.id })

    // Notify the sales mailbox. The enquiry is already stored, so a mail failure is logged, not shown.
    const settings = await getRawSettings()
    const recipients = (settings.enquiryRecipients || process.env.ENQUIRY_TO || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    let emailStatus: 'sent' | 'failed' | 'no-recipient' | 'smtp-off' = 'no-recipient'
    if (recipients.length) {
      const rows: [string, string][] = [
        ['Reference', reference],
        ['Company', values.company],
        ['Country', values.country],
        ['Contact', values.name],
        ['Email', values.email],
        ['Phone', values.phone],
        ['Category', values.category],
        ['Product / model', [values.product, values.model].filter(Boolean).join(' · ')],
        ['Quantity', values.quantity],
        ['Specifications', values.specifications],
        ['Branding', values.branding],
        ['Destination', values.destination],
        ['Delivery terms', values.incoterm],
        ['Delivery requirements', values.delivery],
        ['Attachment', attachment ? `${attachment.name} (download in the admin)` : ''],
        ['Language', locale],
        ['Page', sourcePage],
      ]
      const filled = rows.filter(([, v]) => v)
      const enquiryUrl = `${adminUrl}/admin/enquiries/${enquiry.id}`
      try {
        const sent = await sendMail({
          to: recipients,
          replyTo: values.email,
          subject: `New quotation request ${reference} — ${values.company} (${values.country})`,
          text: `${filled.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nOpen in admin: ${enquiryUrl}`,
          html: `<h2 style="font-family:Arial,sans-serif;color:#081C34">New quotation request</h2>
<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
${filled
  .map(
    ([k, v]) =>
      `<tr><td style="color:#5a6b7d;vertical-align:top;white-space:nowrap"><strong>${escapeHtml(k)}</strong></td><td style="white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
  )
  .join('\n')}
</table>
<p style="font-family:Arial,sans-serif"><a href="${escapeHtml(enquiryUrl)}">Open in admin</a></p>`,
        })
        emailStatus = sent ? 'sent' : 'smtp-off'
      } catch (err) {
        console.error(`Enquiry ${reference}: notification email failed`, err)
        emailStatus = 'failed'
      }
    }
    await db.update(enquiries).set({ emailStatus }).where(eq(enquiries.id, enquiry.id))

    return { status: 'success', reference, submissionId }
  } catch (err) {
    console.error('Enquiry submission failed', err)
    return { status: 'error', message: 'generic', values, submissionId }
  }
}
