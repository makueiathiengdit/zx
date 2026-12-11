/** Page sections. Page text lives in src/content/pages.en.ts (and pages.zh.ts for Chinese). */

export type LinkItem = { label: string; href: string; variant?: 'primary' | 'secondary' | 'link' }
export type Tone = 'light' | 'grey' | 'dark'
export type Visual = 'none' | 'devices' | 'globe' | 'packaging' | 'shipping' | 'quality' | 'city' | 'documents'

export type RichNode =
  | { type: 'h2' | 'h3' | 'p'; text: string }
  | { type: 'ul'; items: string[] }

type Base = { eyebrow?: string; heading?: string; intro?: string; anchor?: string }

export type Block =
  | (Base & {
      blockType: 'hero'
      variant?: 'home' | 'page'
      heading: string
      lead?: string
      body?: string
      links?: LinkItem[]
      visual?: Visual
      image?: string
      /** Shown in place of the image or illustration. */
      globe?: GlobeSpec
    })
  | (Base & {
      blockType: 'featureGrid'
      columns?: '2' | '3' | '4'
      tone?: Tone
      /** With an image (a /public path) on an item, its card shows the photo in place of the icon. */
      items: { icon?: string; title: string; text?: string; image?: string }[]
    })
  | (Base & { blockType: 'categoryGrid'; limit?: number; links?: LinkItem[] })
  | (Base & {
      blockType: 'banner'
      heading: string
      text?: string
      links?: LinkItem[]
      visual?: Visual
      image?: string
      imagePosition?: 'start' | 'end'
      tone?: Tone
    })
  | (Base & {
      blockType: 'split'
      paragraphs: string[]
      links?: LinkItem[]
      visual?: Visual
      image?: string
      imageCaption?: string
      imagePosition?: 'start' | 'end'
      tone?: Tone
    })
  | (Base & { blockType: 'cta'; heading: string; text?: string; links?: LinkItem[] })
  | (Base & { blockType: 'richText'; content: RichNode[] })
  | (Base & {
      blockType: 'checklist'
      icon?: string
      items: { icon?: string; text: string }[]
      note?: string
      links?: LinkItem[]
      tone?: Tone
    })
  | (Base & { blockType: 'process'; steps: { title: string; text?: string }[]; tone?: Tone })
  | (Base & {
      blockType: 'comparison'
      leftHeader?: string
      rightHeader?: string
      rows: { icon?: string; left: string; right?: string }[]
      tone?: Tone
    })
  | (Base & {
      blockType: 'tagList'
      /** With an image (a /public path) on the tags, they show as photo cards instead of pills. */
      tags: { icon?: string; label: string; image?: string }[]
      note?: string
      tone?: Tone
      /** Optional globe beside the tags. */
      globe?: GlobeSpec
    })
  | (Base & { blockType: 'credentials'; emptyText?: string })
  | (Base & { blockType: 'enquiryForm' })
  | (Base & { blockType: 'contactDetails' })

export type GlobePoint = { label: string; lon: number; lat: number }
/** A globe with routes from `origin` to each destination. */
export type GlobeSpec = { title: string; origin: GlobePoint; destinations: GlobePoint[] }

export type PageContent = {
  title: string
  meta?: { title?: string; description?: string }
  layout: Block[]
}
