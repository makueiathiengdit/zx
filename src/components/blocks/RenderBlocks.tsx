/* eslint-disable @next/next/no-img-element -- static images from /public */

import type { Block, RichNode } from '@/content/types'
import { credentialGroups } from '@/db/schema'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { getCategories, getCredentials } from '@/lib/data'
import type { Settings } from '@/lib/types'
import { cx } from '@/lib/utils'

import { CategoryPromoCard } from '../CategoryPromoCard'
import { ContactChannels } from '../ContactChannels'
import { EnquiryForm, type EnquiryPrefill } from '../EnquiryForm'
import { Icon } from '../Icon'
import { Illustration } from '../Illustration'
import { RegionsGlobe } from '../RegionsGlobe'
import { Buttons, MediaImage, SectionHeader } from '../ui'

type BlockOf<T extends Block['blockType']> = Extract<Block, { blockType: T }>

export type BlockContext = {
  locale: Locale
  dict: Dictionary
  settings: Settings
  prefill?: EnquiryPrefill
}

const toneClass = (tone?: string | null) => `tone-${tone || 'light'}`

/** Section image: a file in /public (e.g. "/images/about-office.jpg") or a built-in illustration. */
function Visual({ image, visual, priority }: { image?: string; visual?: string | null; priority?: boolean }) {
  if (image)
    return (
      <img
        src={image}
        alt=""
        className="block-image"
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
      />
    )
  if (!visual || visual === 'none') return null
  return <Illustration variant={visual} />
}

/* -------------------------------------------------------------------------- */

function Hero({ block, ctx, first }: { block: BlockOf<'hero'>; ctx: BlockContext; first: boolean }) {
  const home = block.variant === 'home'
  const hasVisual = Boolean(block.globe || block.image) || Boolean(block.visual && block.visual !== 'none')
  return (
    <section className={cx('hero', home ? 'hero-home' : 'hero-page', hasVisual && 'has-visual')}>
      <div className="hero-bg" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-copy">
          {block.eyebrow && <p className="eyebrow eyebrow-light">{block.eyebrow}</p>}
          {first ? <h1 className="hero-title">{block.heading}</h1> : <h2 className="hero-title">{block.heading}</h2>}
          {block.lead && <p className="hero-lead">{block.lead}</p>}
          {block.body && <p className="hero-body">{block.body}</p>}
          <Buttons links={block.links} locale={ctx.locale} dark />
        </div>
        {hasVisual && (
          <div className={cx('hero-visual', block.globe && 'hero-visual-globe')}>
            {block.globe ? (
              <RegionsGlobe {...block.globe} />
            ) : (
              <Visual image={block.image} visual={block.visual} priority={first} />
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function FeatureGrid({ block }: { block: BlockOf<'featureGrid'> }) {
  return (
    <section className={cx('section', toneClass(block.tone))} id={block.anchor || undefined}>
      <div className="container">
        <SectionHeader eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
        <ul className={cx('feature-grid', `cols-${block.columns || '4'}`)}>
          {block.items?.map((item, i) => (
            <li key={i} className={cx('feature-card', item.image && 'has-image')}>
              {item.image ? (
                <span className="feature-media">
                  <img src={item.image} alt="" loading="lazy" decoding="async" />
                </span>
              ) : item.icon && (
                <span className="feature-icon">
                  <Icon name={item.icon} size={26} />
                </span>
              )}
              <h3>{item.title}</h3>
              {item.text && <p>{item.text}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

async function CategoryGrid({ block, ctx }: { block: BlockOf<'categoryGrid'>; ctx: BlockContext }) {
  const all = await getCategories(ctx.locale)
  const limit = block.limit ?? 8
  const featured = all.filter((c) => c.showOnHome)
  const list = (featured.length ? featured : all).slice(0, limit > 0 ? limit : undefined)
  return (
    <section className="section tone-grey">
      <div className="container">
        <div className="section-header-row">
          <SectionHeader eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
          <Buttons links={block.links} locale={ctx.locale} />
        </div>
        <ul className="category-grid is-scroller">
          {list.map((c) => (
            <li key={c.id}>
              <CategoryPromoCard category={c} locale={ctx.locale} label={ctx.dict.cta.viewCategory} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Banner({ block, ctx }: { block: BlockOf<'banner'>; ctx: BlockContext }) {
  const dark = (block.tone || 'dark') === 'dark'
  return (
    <section className="section section-tight" id={block.anchor || undefined}>
      <div className="container">
        <div className={cx('banner', `tone-${block.tone || 'dark'}`, block.imagePosition === 'start' && 'is-reversed')}>
          <div className="banner-copy">
            {block.eyebrow && <p className={cx('eyebrow', dark && 'eyebrow-light')}>{block.eyebrow}</p>}
            <h2 className="banner-title">{block.heading}</h2>
            {block.text && <p className="banner-text">{block.text}</p>}
            <Buttons links={block.links} locale={ctx.locale} dark={dark} />
          </div>
          <div className="banner-visual">
            <Visual image={block.image} visual={block.visual} />
          </div>
        </div>
      </div>
    </section>
  )
}

function Split({ block, ctx }: { block: BlockOf<'split'>; ctx: BlockContext }) {
  const dark = block.tone === 'dark'
  const hasVisual = Boolean(block.image) || Boolean(block.visual && block.visual !== 'none')
  return (
    <section className={cx('section', toneClass(block.tone))} id={block.anchor || undefined}>
      <div className={cx('container split', block.imagePosition === 'start' && 'is-reversed', !hasVisual && 'no-visual')}>
        <div className="split-copy">
          {block.eyebrow && <p className={cx('eyebrow', dark && 'eyebrow-light')}>{block.eyebrow}</p>}
          {block.heading && <h2 className="section-title">{block.heading}</h2>}
          <div className="prose">
            {block.paragraphs?.map((text, i) => <p key={i}>{text}</p>)}
          </div>
          <Buttons links={block.links} locale={ctx.locale} dark={dark} />
        </div>
        {hasVisual && (
          <figure className={cx('split-visual', !block.image && 'is-illustration')}>
            <Visual image={block.image} visual={block.visual} />
            {block.imageCaption && <figcaption>{block.imageCaption}</figcaption>}
          </figure>
        )}
      </div>
    </section>
  )
}

function Cta({ block, ctx }: { block: BlockOf<'cta'>; ctx: BlockContext }) {
  return (
    <section className="cta-band">
      <div className="cta-bg" aria-hidden="true" />
      <div className="container cta-inner">
        <div>
          <h2 className="cta-title">{block.heading}</h2>
          {block.text && <p className="cta-text">{block.text}</p>}
        </div>
        <Buttons links={block.links} locale={ctx.locale} dark />
      </div>
    </section>
  )
}

function RichContent({ nodes }: { nodes: RichNode[] }) {
  return (
    <div className="prose prose-rich">
      {nodes.map((n, i) =>
        n.type === 'ul' ? (
          <ul key={i}>
            {n.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        ) : n.type === 'h2' ? (
          <h2 key={i}>{n.text}</h2>
        ) : n.type === 'h3' ? (
          <h3 key={i}>{n.text}</h3>
        ) : (
          <p key={i}>{n.text}</p>
        ),
      )}
    </div>
  )
}

function RichTextSection({ block }: { block: BlockOf<'richText'> }) {
  return (
    <section className="section" id={block.anchor || undefined}>
      <div className="container container-narrow">
        {block.heading && <h2 className="section-title">{block.heading}</h2>}
        <RichContent nodes={block.content} />
      </div>
    </section>
  )
}

function Checklist({ block, ctx }: { block: BlockOf<'checklist'>; ctx: BlockContext }) {
  const dark = block.tone === 'dark'
  return (
    <section className={cx('section', toneClass(block.tone))} id={block.anchor || undefined}>
      <div className="container checklist-layout">
        <div className="checklist-head">
          {block.icon && (
            <span className="checklist-badge">
              <Icon name={block.icon} size={30} />
            </span>
          )}
          <SectionHeader eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
          <Buttons links={block.links} locale={ctx.locale} dark={dark} />
        </div>
        <div>
          <ul className="checklist">
            {block.items?.map((item, i) => (
              <li key={i}>
                <span className="checklist-icon">
                  <Icon name={item.icon || 'check'} size={22} />
                </span>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
          {block.note && <p className="note">{block.note}</p>}
        </div>
      </div>
    </section>
  )
}

function Process({ block }: { block: BlockOf<'process'> }) {
  return (
    <section className={cx('section', toneClass(block.tone))} id={block.anchor || undefined}>
      <div className="container">
        <SectionHeader eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
        <ol className="process">
          {block.steps?.map((step, i) => (
            <li key={i} className="process-step">
              <span className="process-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{step.title}</h3>
              {step.text && <p>{step.text}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Comparison({ block }: { block: BlockOf<'comparison'> }) {
  return (
    <section className={cx('section', toneClass(block.tone))} id={block.anchor || undefined}>
      <div className="container">
        <SectionHeader eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
        <div className="compare">
          {(block.leftHeader || block.rightHeader) && (
            <div className="compare-row compare-head" aria-hidden="true">
              <span>{block.leftHeader}</span>
              <span>{block.rightHeader}</span>
            </div>
          )}
          <dl>
            {block.rows?.map((row, i) => (
              <div key={i} className="compare-row">
                <dt>
                  {row.icon && <Icon name={row.icon} size={22} />}
                  {row.left}
                </dt>
                <dd>{row.right}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

function TagList({ block }: { block: BlockOf<'tagList'> }) {
  const content = (
    <>
      <SectionHeader eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
      {block.tags?.some((tag) => tag.image) ? (
        <ul className="industry-grid">
          {block.tags.map((tag, i) => (
            <li key={i} className="industry-card">
              <span className="industry-card-media">
                {tag.image && <img src={tag.image} alt="" loading="lazy" decoding="async" />}
              </span>
              <span className="industry-card-label">
                {tag.icon && <Icon name={tag.icon} size={20} />}
                {tag.label}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="tag-list">
          {block.tags?.map((tag, i) => (
            <li key={i}>
              {tag.icon && <Icon name={tag.icon} size={20} />}
              {tag.label}
            </li>
          ))}
        </ul>
      )}
      {block.note && <p className="note">{block.note}</p>}
    </>
  )
  return (
    <section className={cx('section', toneClass(block.tone), block.globe && 'has-globe')} id={block.anchor || undefined}>
      <div className="container">
        {block.globe ? (
          <div className="globe-split">
            <div>{content}</div>
            <div className="globe-wrap">
              <RegionsGlobe {...block.globe} />
            </div>
          </div>
        ) : (
          content
        )}
      </div>
    </section>
  )
}

async function Credentials({ block, ctx }: { block: BlockOf<'credentials'>; ctx: BlockContext }) {
  const items = await getCredentials(ctx.locale)
  if (!items.length && !block.emptyText) return null
  const groups = credentialGroups
    .map((g) => ({ ...g, items: items.filter((i) => i.group === g.value) }))
    .filter((g) => g.items.length > 0)
  return (
    <section className="section" id={block.anchor || undefined}>
      <div className="container">
        <SectionHeader eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
        {groups.length === 0 ? (
          <div className="empty-state">
            <Icon name="documents" size={28} />
            <p>{block.emptyText}</p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.value} className="credential-group">
              <h3>{ctx.locale === 'zh' ? group.zh : group.label}</h3>
              <ul className="credential-grid">
                {group.items.map((item) => {
                  const file = item.file
                  const img = item.images[0]
                  return (
                    <li key={item.id} className="credential-card">
                      {img && <MediaImage media={img} size="card" sizes="(max-width: 700px) 100vw, 33vw" />}
                      <h4>{item.title}</h4>
                      {item.description && <p>{item.description}</p>}
                      {file && (
                        <a href={file.url} className="btn-link" target="_blank" rel="noopener noreferrer">
                          {file.title} <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

async function EnquirySection({ block, ctx }: { block: BlockOf<'enquiryForm'>; ctx: BlockContext }) {
  const categories = await getCategories(ctx.locale)
  return (
    <section className="section tone-grey" id={block.anchor || 'enquiry'}>
      <div className="container container-form">
        <SectionHeader eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
        <EnquiryForm
          locale={ctx.locale}
          t={ctx.dict.form}
          categories={categories.map((c) => ({ slug: c.slug, title: c.title }))}
          prefill={ctx.prefill}
          turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined}
        />
      </div>
    </section>
  )
}

function ContactDetails({ block, ctx }: { block: BlockOf<'contactDetails'>; ctx: BlockContext }) {
  return (
    <section className="section">
      <div className="container contact-layout">
        <SectionHeader eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
        <ContactChannels settings={ctx.settings} dict={ctx.dict} />
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */

export function RenderBlocks({ blocks, ctx }: { blocks?: Block[]; ctx: BlockContext }) {
  if (!blocks?.length) return null
  return (
    <>
      {blocks.map((block, index) => {
        const key = index
        switch (block.blockType) {
          case 'hero':
            return <Hero key={key} block={block} ctx={ctx} first={index === 0} />
          case 'featureGrid':
            return <FeatureGrid key={key} block={block} />
          case 'categoryGrid':
            return <CategoryGrid key={key} block={block} ctx={ctx} />
          case 'banner':
            return <Banner key={key} block={block} ctx={ctx} />
          case 'split':
            return <Split key={key} block={block} ctx={ctx} />
          case 'cta':
            return <Cta key={key} block={block} ctx={ctx} />
          case 'richText':
            return <RichTextSection key={key} block={block} />
          case 'checklist':
            return <Checklist key={key} block={block} ctx={ctx} />
          case 'process':
            return <Process key={key} block={block} />
          case 'comparison':
            return <Comparison key={key} block={block} />
          case 'tagList':
            return <TagList key={key} block={block} />
          case 'credentials':
            return <Credentials key={key} block={block} ctx={ctx} />
          case 'enquiryForm':
            return <EnquirySection key={key} block={block} ctx={ctx} />
          case 'contactDetails':
            return <ContactDetails key={key} block={block} ctx={ctx} />
          default:
            return null
        }
      })}
    </>
  )
}
