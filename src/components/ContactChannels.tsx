/* eslint-disable @next/next/no-img-element */
import type { Dictionary } from '@/i18n/dictionaries'
import type { Settings } from '@/lib/types'
import { digitsOnly } from '@/lib/utils'

import { Icon } from './Icon'

/** Contact details from Site Settings. Unset channels are hidden; unverified ones can show a "pending" note. */
export function ContactChannels({
  settings,
  dict,
  variant = 'card',
}: {
  settings: Settings
  dict: Dictionary
  variant?: 'card' | 'footer'
}) {
  const t = dict.contact
  const pending = settings.showPendingPlaceholders !== false
  const wa = settings.whatsapp ? digitsOnly(settings.whatsapp) : ''
  const qr = settings.wechatQr

  const rows: { icon: string; label: string; value: React.ReactNode; pending?: boolean }[] = []

  if (variant === 'card' && settings.legalName)
    rows.push({ icon: 'documents', label: t.legalName, value: settings.legalName })
  if (variant === 'card' && settings.contactPerson)
    rows.push({ icon: 'users', label: t.person, value: settings.contactPerson })
  if (settings.phone)
    rows.push({
      icon: 'support',
      label: t.phone,
      value: <a href={`tel:+${digitsOnly(settings.phone)}`}>{settings.phone}</a>,
    })
  if (settings.email) {
    rows.push({ icon: 'contact', label: t.email, value: <a href={`mailto:${settings.email}`}>{settings.email}</a> })
  } else if (pending) {
    rows.push({ icon: 'contact', label: t.email, value: t.pending, pending: true })
  }
  if (wa)
    rows.push({
      icon: 'contact',
      label: t.whatsapp,
      value: (
        <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
          {settings.whatsapp}
        </a>
      ),
    })
  if (settings.wechatId) rows.push({ icon: 'contact', label: t.wechat, value: settings.wechatId })
  if (settings.city) rows.push({ icon: 'gps', label: t.location, value: settings.city })
  if (variant === 'card') {
    if (settings.address) {
      rows.push({ icon: 'globe', label: t.address, value: <span className="pre-line">{settings.address}</span> })
    } else if (pending) {
      rows.push({ icon: 'globe', label: t.address, value: t.pending, pending: true })
    }
    if (settings.businessHours) rows.push({ icon: 'terms', label: t.hours, value: settings.businessHours })
  }

  if (variant === 'footer') {
    return (
      <ul className="footer-contact">
        {rows.map((r) => (
          <li key={r.label}>
            <span className="footer-contact-label">{r.label}</span>
            <span className={r.pending ? 'pending' : undefined}>{r.value}</span>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="contact-card">
      <dl className="contact-list">
        {rows.map((r) => (
          <div key={r.label} className="contact-row">
            <span className="contact-icon">
              <Icon name={r.icon} size={20} />
            </span>
            <dt>{r.label}</dt>
            <dd className={r.pending ? 'pending' : undefined}>{r.value}</dd>
          </div>
        ))}
      </dl>
      {(wa || qr) && (
        <div className="contact-quick">
          {wa && (
            <a className="btn btn-whatsapp" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
              <WhatsAppGlyph /> {t.chatWhatsapp}
            </a>
          )}
          {qr?.url && (
            <figure className="wechat-qr">
              <img src={qr.url} alt={qr.alt || 'WeChat QR code'} width={140} height={140} />
              <figcaption>{t.scanWechat}</figcaption>
            </figure>
          )}
        </div>
      )}
    </div>
  )
}

export function WhatsAppGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z" />
    </svg>
  )
}

export function WhatsAppFloat({ number, label }: { number?: string | null; label: string }) {
  const wa = number ? digitsOnly(number) : ''
  if (!wa) return null
  return (
    <a className="whatsapp-float" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label={label}>
      <WhatsAppGlyph size={28} />
    </a>
  )
}
