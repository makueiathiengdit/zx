import { AdminForm } from '@/components/admin/AdminForm'
import { Area, Check, Grid, ImageSlot, Section, Text } from '@/components/admin/fields'
import { Flash, PageHead } from '@/components/admin/ui'
import { saveSettings } from '@/lib/admin/content-actions'
import { getRawSettings, getSettings } from '@/lib/data'

export const metadata = { title: 'Site settings' }

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const [s, resolved] = await Promise.all([getRawSettings(), getSettings('en')])
  const zh = s.zh || {}
  return (
    <>
      <PageHead title="Site settings" description="Company details, contact channels and enquiry notifications used across the website." />
      <Flash params={await searchParams} messages={{ saved: 'Settings saved. The website has been updated.' }} />
      <AdminForm action={saveSettings} key={JSON.stringify(s)}>
        <div className="form-layout">
          <div>
            <Section title="Company">
              <Grid>
                <Text label="Brand name" name="brandName" defaultValue={s.brandName} required />
                <Text label="Legal name" name="legalName" defaultValue={s.legalName} />
              </Grid>
              <Text label="Tagline" name="tagline" defaultValue={s.tagline} />
              <Area label="Footer description" name="footerAbout" defaultValue={s.footerAbout} rows={3} />
            </Section>
            <Section title="Contact" description="Leave a field empty to hide it on the website.">
              <Grid>
                <Text label="Contact person" name="contactPerson" defaultValue={s.contactPerson} />
                <Text label="Email" name="email" type="email" defaultValue={s.email} />
                <Text label="Phone" name="phone" defaultValue={s.phone} />
                <Text label="WhatsApp number" name="whatsapp" defaultValue={s.whatsapp} hint="International format, e.g. +86 136 0000 0000." />
                <Text label="WeChat ID" name="wechatId" defaultValue={s.wechatId} />
                <Text label="Business hours" name="businessHours" defaultValue={s.businessHours} />
                <Text label="City" name="city" defaultValue={s.city} />
              </Grid>
              <Area label="Registered address" name="address" defaultValue={s.address} rows={2} hint="Only once verified." />
              <Check
                label="Show “being verified” placeholders"
                name="showPendingPlaceholders"
                defaultChecked={s.showPendingPlaceholders}
                hint="While on, an empty email or address shows a “pending verification” note on the website instead of being hidden."
              />
            </Section>
            <Section title="Enquiry notifications">
              <Text
                label="Send new quotation requests to"
                name="enquiryRecipients"
                defaultValue={s.enquiryRecipients}
                hint="Comma-separated emails. Falls back to ENQUIRY_TO on the server. Needs SMTP settings in .env."
              />
            </Section>
            <details className="form-section translation" open={Boolean(zh.tagline)}>
              <summary>
                <h2>Chinese translation (中文)</h2>
                <span className="muted">Optional.</span>
              </summary>
              <Text label="口号 Tagline" name="zh_tagline" defaultValue={zh.tagline} />
              <Area label="页脚简介 Footer description" name="zh_footerAbout" defaultValue={zh.footerAbout} rows={3} />
              <Grid>
                <Text label="城市 City" name="zh_city" defaultValue={zh.city} />
                <Text label="营业时间 Business hours" name="zh_businessHours" defaultValue={zh.businessHours} />
              </Grid>
              <Area label="地址 Address" name="zh_address" defaultValue={zh.address} rows={2} />
            </details>
          </div>
          <aside className="form-side">
            <Section title="Images">
              <ImageSlot label="Logo" name="logo" current={resolved.logo} hint="Optional. The text logo is used when empty." />
              <ImageSlot label="WeChat QR code" name="wechatQr" current={resolved.wechatQr} />
              <ImageSlot label="Social share image" name="shareImage" current={resolved.shareImage} hint="1200×630 recommended." />
            </Section>
            <button type="submit" className="abtn btn-primary btn-block">
              Save settings
            </button>
          </aside>
        </div>
      </AdminForm>
    </>
  )
}
