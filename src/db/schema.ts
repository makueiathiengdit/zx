import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

/*
 * Convention: text columns hold English. Optional Chinese translations live in the `zh` JSON column
 * with the same field names; the website falls back to English for anything left empty.
 */

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
}

/* ---------- Admin users & sessions ---------- */

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name'),
  passwordHash: text('password_hash').notNull(),
  ...timestamps,
})

export const sessions = pgTable(
  'sessions',
  {
    /** SHA-256 of the session token (the token itself only lives in the cookie). */
    id: text('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  },
  (t) => [index('sessions_user_idx').on(t.userId)],
)

/* ---------- Files ---------- */

export type ImageVariant = { file: string; width: number; height: number }

/** Images stored in UPLOAD_DIR/public/images, with resized WebP variants. */
export const media = pgTable('media', {
  id: serial('id').primaryKey(),
  file: text('file').notNull(),
  width: integer('width').notNull(),
  height: integer('height').notNull(),
  variants: jsonb('variants').$type<{ thumb?: ImageVariant; card?: ImageVariant; large?: ImageVariant }>().notNull(),
  alt: text('alt').notNull().default(''),
  /** Internal note on source / usage rights. */
  note: text('note'),
  ...timestamps,
})

/** Public downloads (datasheets, manuals, certificates) in UPLOAD_DIR/public/docs. */
export const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  file: text('file').notNull(),
  originalName: text('original_name').notNull(),
  mimeType: text('mime_type').notNull(),
  size: integer('size').notNull(),
  ...timestamps,
})

/* ---------- Catalogue ---------- */

export type CategoryZh = { title?: string; summary?: string; intro?: string; productTypes?: string[] }

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  summary: text('summary').notNull().default(''),
  intro: text('intro').notNull().default(''),
  /** Product types shown as "sourcing options" (English). */
  productTypes: jsonb('product_types').$type<string[]>().notNull().default([]),
  /** Specification rows pre-filled on new products in this category. */
  specLabels: jsonb('spec_labels').$type<string[]>().notNull().default([]),
  icon: text('icon').notNull().default('package'),
  imageId: integer('image_id').references(() => media.id, { onDelete: 'set null' }),
  sortOrder: integer('sort_order').notNull().default(100),
  showOnHome: boolean('show_on_home').notNull().default(false),
  zh: jsonb('zh').$type<CategoryZh>().notNull().default({}),
  ...timestamps,
})

export type Spec = { label: string; value: string }
export type Commercial = { moq?: string; branding?: string; samples?: string; leadTime?: string; warranty?: string }
export type ProductDoc = { documentId: number; kind: 'datasheet' | 'manual' | 'certificate' | 'other' }
export type ProductZh = {
  name?: string
  summary?: string
  overview?: string
  intendedBuyer?: string
  keySpecs?: string[]
  features?: string[]
  useCases?: string[]
  specs?: Spec[]
  commercial?: Commercial
}

export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    status: text('status', { enum: ['draft', 'published'] }).notNull().default('draft'),
    name: text('name').notNull(),
    model: text('model').notNull().default(''),
    categoryId: integer('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'restrict' }),
    /** Image ids in display order; the first is the main image. */
    imageIds: jsonb('image_ids').$type<number[]>().notNull().default([]),
    summary: text('summary').notNull().default(''),
    overview: text('overview').notNull().default(''),
    keySpecs: jsonb('key_specs').$type<string[]>().notNull().default([]),
    features: jsonb('features').$type<string[]>().notNull().default([]),
    useCases: jsonb('use_cases').$type<string[]>().notNull().default([]),
    intendedBuyer: text('intended_buyer').notNull().default(''),
    specs: jsonb('specs').$type<Spec[]>().notNull().default([]),
    commercial: jsonb('commercial').$type<Commercial>().notNull().default({}),
    documents: jsonb('documents').$type<ProductDoc[]>().notNull().default([]),
    featured: boolean('featured').notNull().default(false),
    isSample: boolean('is_sample').notNull().default(false),
    zh: jsonb('zh').$type<ProductZh>().notNull().default({}),
    ...timestamps,
  },
  (t) => [index('products_category_idx').on(t.categoryId), index('products_status_idx').on(t.status)],
)

/* ---------- Corporate credentials ---------- */

export const credentialGroups = [
  { value: 'registration', label: 'Business registration', zh: '营业执照与注册信息' },
  { value: 'office', label: 'Registered office', zh: '注册办公地址' },
  { value: 'partners', label: 'Manufacturing partners', zh: '制造合作伙伴' },
  { value: 'product', label: 'Product documentation & certifications', zh: '产品资料与认证' },
  { value: 'references', label: 'Customer references', zh: '客户参考' },
] as const

export type CredentialZh = { title?: string; description?: string }

export const credentials = pgTable('credentials', {
  id: serial('id').primaryKey(),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('draft'),
  group: text('group').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  documentId: integer('document_id').references(() => documents.id, { onDelete: 'set null' }),
  imageIds: jsonb('image_ids').$type<number[]>().notNull().default([]),
  sortOrder: integer('sort_order').notNull().default(100),
  /** Internal: who verified this, when, and the authorization to publish. */
  verification: text('verification').notNull().default(''),
  zh: jsonb('zh').$type<CredentialZh>().notNull().default({}),
  ...timestamps,
})

/* ---------- Site settings (single row) ---------- */

export type SiteSettings = {
  brandName: string
  legalName: string
  tagline: string
  footerAbout: string
  contactPerson: string
  phone: string
  email: string
  whatsapp: string
  wechatId: string
  wechatQrId: number | null
  city: string
  address: string
  businessHours: string
  logoId: number | null
  shareImageId: number | null
  enquiryRecipients: string
  showPendingPlaceholders: boolean
  zh: { tagline?: string; footerAbout?: string; city?: string; address?: string; businessHours?: string }
}

export const settings = pgTable('settings', {
  id: integer('id').primaryKey().default(1),
  data: jsonb('data').$type<Partial<SiteSettings>>().notNull().default({}),
  ...timestamps,
})

/* ---------- Enquiries ---------- */

export const enquiryStatuses = ['new', 'in-progress', 'quoted', 'won', 'closed', 'spam'] as const

export const enquiries = pgTable(
  'enquiries',
  {
    id: serial('id').primaryKey(),
    reference: text('reference').notNull(),
    status: text('status', { enum: enquiryStatuses }).notNull().default('new'),
    emailStatus: text('email_status', { enum: ['sent', 'failed', 'no-recipient', 'smtp-off'] }),
    company: text('company').notNull(),
    country: text('country').notNull(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull().default(''),
    category: text('category').notNull().default(''),
    product: text('product').notNull().default(''),
    model: text('model').notNull().default(''),
    quantity: text('quantity').notNull(),
    specifications: text('specifications').notNull().default(''),
    branding: text('branding').notNull().default(''),
    destination: text('destination').notNull().default(''),
    incoterm: text('incoterm').notNull().default(''),
    delivery: text('delivery').notNull().default(''),
    /** Private file in UPLOAD_DIR/private/enquiries. */
    attachmentFile: text('attachment_file'),
    attachmentName: text('attachment_name'),
    attachmentMime: text('attachment_mime'),
    consent: boolean('consent').notNull().default(false),
    locale: text('locale').notNull().default('en'),
    sourcePage: text('source_page').notNull().default(''),
    notes: text('notes').notNull().default(''),
    ...timestamps,
  },
  (t) => [uniqueIndex('enquiries_reference_idx').on(t.reference), index('enquiries_status_idx').on(t.status)],
)

export type User = typeof users.$inferSelect
export type MediaRow = typeof media.$inferSelect
export type DocumentRow = typeof documents.$inferSelect
export type CategoryRow = typeof categories.$inferSelect
export type ProductRow = typeof products.$inferSelect
export type CredentialRow = typeof credentials.$inferSelect
export type EnquiryRow = typeof enquiries.$inferSelect
