import 'server-only';

const esc = (text: string) => text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/**
 * Email the restaurant (via Resend). Does nothing until RESEND_API_KEY and ALERT_EMAIL_TO are set, and never throws,
 * so a mail problem can never stop a booking.
 */
export async function emailStaff(subject: string, lines: string[]) {
  const key = process.env.RESEND_API_KEY, to = process.env.ALERT_EMAIL_TO;
  if (!key || !to) return;
  const admin = `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/admin/bookings`;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.ALERT_EMAIL_FROM || 'The Wok <onboarding@resend.dev>',
        to: to.split(',').map(s => s.trim()).filter(Boolean),
        subject,
        html: `<p>${lines.map(esc).join('<br>')}</p><p><a href="${esc(admin)}">Open the Bookings page</a></p>`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('Staff email failed', res.status, await res.text());
  } catch (error) {
    console.error('Staff email failed', error);
  }
}
