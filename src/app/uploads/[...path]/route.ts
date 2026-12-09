import { readFile, stat } from 'fs/promises'
import path from 'path'

import { PUBLIC_DIR, safeJoin } from '@/lib/uploads'

const TYPES: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.zip': 'application/zip',
}

/**
 * Serves public uploads (images and documents) from UPLOAD_DIR/public.
 * File names are unique per upload, so they can be cached forever.
 * On a VPS you can let Nginx serve this folder directly instead (see README).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path
  if (!parts?.length || !['images', 'docs'].includes(parts[0])) return new Response('Not found', { status: 404 })

  let file: string
  try {
    file = safeJoin(PUBLIC_DIR, ...parts)
  } catch {
    return new Response('Not found', { status: 404 })
  }
  const ext = path.extname(file).toLowerCase()
  const type = TYPES[ext]
  if (!type) return new Response('Not found', { status: 404 })

  try {
    const info = await stat(file)
    if (!info.isFile()) return new Response('Not found', { status: 404 })
    const body = await readFile(file)
    const headers: Record<string, string> = {
      'Content-Type': type,
      'Content-Length': String(info.size),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    }
    if (parts[0] === 'docs' && type !== 'application/pdf' && !type.startsWith('image/')) {
      headers['Content-Disposition'] = `attachment; filename="${path.basename(file)}"`
    }
    return new Response(new Uint8Array(body), { headers })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
