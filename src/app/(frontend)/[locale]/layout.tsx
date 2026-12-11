import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { notFound } from 'next/navigation'

import { WhatsAppFloat } from '@/components/ContactChannels'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { dirFor, isLocale, localeTags, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getCategories, getSettings } from '@/lib/data'
import { siteUrl, staticParams } from '@/lib/utils'

import '../styles.css'

// Self-hosted at build time by Next.js: no requests to Google from visitors' browsers.
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' })

export const revalidate = 600

export function generateStaticParams() {
  return staticParams(() => locales.map((locale) => ({ locale })))
}

export const viewport: Viewport = {
  themeColor: '#081C34',
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const settings = await getSettings(locale)
  return {
    metadataBase: new URL(siteUrl),
    applicationName: settings.brandName,
    title: { default: settings.brandName, template: `%s` },
    icons: { icon: '/icon.png', apple: '/apple-icon.png' },
    formatDetection: { telephone: false },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const [settings, categories] = await Promise.all([getSettings(locale), getCategories(locale)])
  const dict = getDictionary(locale)
  const logoUrl = settings.logo?.url ?? null

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.brandName,
    legalName: settings.legalName || undefined,
    url: `${siteUrl}/${locale}`,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.city ? { address: { '@type': 'PostalAddress', addressLocality: settings.city } } : {}),
  }

  return (
    <html lang={localeTags[locale]} dir={dirFor(locale)} className={inter.variable}>
      <body>
        <Header
          locale={locale}
          nav={dict.nav}
          quoteLabel={dict.cta.quote}
          brandName={settings.brandName}
          logoUrl={logoUrl}
        />
        <main id="main">{children}</main>
        <Footer locale={locale} dict={dict} settings={settings} categories={categories} />
        <WhatsAppFloat number={settings.whatsapp} label={dict.contact.chatWhatsapp} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  )
}
