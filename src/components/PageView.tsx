import { notFound } from 'next/navigation'

import { getPage } from '@/content'
import type { PageContent } from '@/content/types'
import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getSettings } from '@/lib/data'

import { RenderBlocks } from './blocks/RenderBlocks'

export async function PageView({ slug, locale }: { slug: string; locale: Locale }) {
  const page = getPage(slug, locale)
  if (!page) notFound()
  const settings = await getSettings(locale)
  const dict = getDictionary(locale)
  const startsWithHero = page.layout[0]?.blockType === 'hero'
  return (
    <>
      {!startsWithHero && <h1 className="sr-only">{page.title}</h1>}
      <RenderBlocks blocks={page.layout} ctx={{ locale, dict, settings }} />
    </>
  )
}

/** Meta description fallback: the page hero's lead text. */
export function pageDescription(page: PageContent | null): string | undefined {
  const hero = page?.layout.find((b) => b.blockType === 'hero')
  if (hero?.blockType === 'hero') return (hero.lead || hero.body)?.slice(0, 165)
  return undefined
}
