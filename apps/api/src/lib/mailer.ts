// Minimal pluggable mailer. With RESEND_API_KEY set it sends real email via
// Resend; otherwise it logs the message to the console so flows like password
// reset work end-to-end in local dev without an email account.
export async function sendMail(opts: { to: string; subject: string; html: string }): Promise<void> {
  const key = process.env.RESEND_API_KEY

  if (!key) {
    console.log(
      `\n📧 [DEV EMAIL — RESEND_API_KEY не задан]\n  Кому: ${opts.to}\n  Тема: ${opts.subject}\n  ${opts.html}\n`,
    )
    return
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.MAIL_FROM ?? 'CodeHive <onboarding@resend.dev>',
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
    }),
  })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`Mail send failed (${res.status}): ${body}`)
  }
}
