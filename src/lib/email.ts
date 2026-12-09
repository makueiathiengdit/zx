import nodemailer, { type Transporter } from 'nodemailer'

type Mail = { to: string[]; subject: string; text: string; html: string; replyTo?: string }

let transport: Transporter | null = null

function getTransport() {
  if (!process.env.SMTP_HOST) return null
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 587)
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
  }
  return transport
}

/**
 * Sends an email via SMTP and returns true. Without SMTP settings (development) the email is printed
 * to the console and false is returned.
 */
export async function sendMail(mail: Mail): Promise<boolean> {
  const t = getTransport()
  if (!t) {
    console.log(`[email] SMTP not configured. Would send to ${mail.to.join(', ')}: ${mail.subject}\n${mail.text}`)
    return false
  }
  const fromName = process.env.EMAIL_FROM_NAME || 'ZX Global Technology'
  await t.sendMail({
    from: `"${fromName}" <${process.env.EMAIL_FROM_ADDRESS}>`,
    to: mail.to,
    replyTo: mail.replyTo,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  })
  return true
}
