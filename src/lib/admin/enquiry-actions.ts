'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { db } from '@/db'
import { enquiries, enquiryStatuses } from '@/db/schema'
import { requireUser } from '@/lib/auth'
import { deletePrivateAttachment } from '@/lib/uploads'

import { str, type FormState } from './form'

export async function updateEnquiry(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireUser()
  const status = str(fd, 'status') as (typeof enquiryStatuses)[number]
  if (!enquiryStatuses.includes(status)) return { error: 'Choose a valid status.' }
  await db.update(enquiries).set({ status, notes: str(fd, 'notes', 10000) }).where(eq(enquiries.id, id))
  revalidatePath('/admin', 'layout')
  return { ok: 'Saved.' }
}

export async function deleteEnquiry(id: number, _prev: FormState, _fd: FormData): Promise<FormState> {
  await requireUser()
  const [row] = await db.delete(enquiries).where(eq(enquiries.id, id)).returning()
  if (row?.attachmentFile) await deletePrivateAttachment(row.attachmentFile)
  revalidatePath('/admin', 'layout')
  redirect('/admin/enquiries?deleted=1')
}
