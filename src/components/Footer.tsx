import Link from 'next/link'

import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { Category, Settings } from '@/lib/types'

import { ContactChannels } from './ContactChannels'
import { Logo } from './Logo'

export function Footer({
  locale,
  dict,
  settings,
  categories,
}: {
  locale: Locale
  dict: Dictionary
  settings: Settings
  categories: Category[]
}) {
  const l = (href: string) => `/${locale}${href}`
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo brandName={settings.brandName} />
          {settings.tagline && <p className="footer-tagline">{settings.tagline}</p>}
          <p className="footer-about">{settings.footerAbout || dict.footer.positioning}</p>
          <Link href={l('/contact#enquiry')} className="btn btn-primary btn-sm">
            {dict.cta.quote}
          </Link>
        </div>

        <nav aria-label={dict.footer.company}>
          <h2 className="footer-heading">{dict.footer.company}</h2>
          <ul>
            <li><Link href={l('/about')}>{dict.nav.about}</Link></li>
            <li><Link href={l('/oem-odm')}>{dict.nav.oem}</Link></li>
            <li><Link href={l('/quality-assurance')}>{dict.nav.quality}</Link></li>
            <li><Link href={l('/global-supply')}>{dict.nav.supply}</Link></li>
            <li><Link href={l('/corporate-credentials')}>{dict.nav.credentials}</Link></li>
            <li><Link href={l('/contact')}>{dict.nav.contact}</Link></li>
          </ul>
        </nav>

        <nav aria-label={dict.footer.catalogue}>
          <h2 className="footer-heading">{dict.footer.catalogue}</h2>
          <ul className="footer-cats">
            {categories.slice(0, 8).map((c) => (
              <li key={c.id}>
                <Link href={l(`/products/${c.slug}`)}>{c.title}</Link>
              </li>
            ))}
            <li>
              <Link href={l('/products')} className="footer-more">
                {dict.cta.allProducts} →
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="footer-heading">{dict.footer.contact}</h2>
          <ContactChannels settings={settings} dict={dict} variant="footer" />
        </div>
      </div>
      <div className="container footer-bottom">
        <p>
          © {year} {settings.legalName || settings.brandName}. {dict.footer.rights}
        </p>
        <Link href={l('/privacy')}>{dict.footer.privacy}</Link>
      </div>
    </footer>
  )
}
