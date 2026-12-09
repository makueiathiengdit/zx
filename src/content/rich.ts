import type { RichNode } from './types'

/** Small helpers for writing rich text (headings, paragraphs, bullet lists) in page content. */
export const h = (text: string, tag: 'h2' | 'h3' = 'h2'): RichNode => ({ type: tag, text })
export const p = (text: string): RichNode => ({ type: 'p', text })
export const ul = (items: string[]): RichNode => ({ type: 'ul', items })
export const doc = (...nodes: RichNode[]) => nodes
