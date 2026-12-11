import 'server-only';

const esc = (text: string) => text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/**
 * Email the restaurant (via Brevo). Does nothing until BREVO_API_KEY, ALERT_EMAIL_TO and ALERT_EMAIL_FROM are set,
 * and never throws, so a mail problem can never stop a booking.
 * ALERT_EMAIL_FROM must be a sender you have verified in Brevo.
 */
export async function emailStaff(subject: string, lines: string[]) {
  const key = process.env.BREVO_API_KEY, to = process.env.ALERT_EMAIL_TO, from = process.env.ALERT_EMAIL_FROM;
  if (!key || !to || !from) return;
  const admin = `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/admin/bookings`;
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: 'The Wok bookings', email: from },
        to: to.split(',').map(s => s.trim()).filter(Boolean).map(email => ({ email })),
        subject,
        htmlContent: `<p>${lines.map(esc).join('<br>')}</p><p><a href="${esc(admin)}">Open the Bookings page</a></p>`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('Staff email failed', res.status, await res.text());
  } catch (error) {
    console.error('Staff email failed', error);
  }
}
