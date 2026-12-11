'use server';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { MAX_PARTY, MAX_PENDING_PER_VISITOR, MAX_UPCOMING_PER_PHONE, isBookableDate, type TableOption } from '@/lib/booking-rules';
import { emailStaff } from '@/lib/notify';
import { cancelGuestBooking, createBooking, daySlots, findGuestBooking, type GuestBooking, freeTimes, recentPendingFromClient, tableOptions, upcomingCount } from '@/lib/bookings';

// Public: anyone can call these, so every value is checked here.
const validParty = (party: number) => Number.isInteger(party) && party >= 1 && party <= MAX_PARTY;

export async function getTimes(date: string, party: number): Promise<string[]> {
  return isBookableDate(date, new Date()) && validParty(party) ? freeTimes(date, party) : [];
}

export async function getTables(date: string, time: string, party: number): Promise<TableOption[]> {
  if (!validParty(party)) return [];
  const slot = date && time && isBookableDate(date, new Date()) ? (await daySlots(date)).find(s => s.time === time) : undefined;
  return tableOptions(slot?.at ?? null, party);
}

/** A hash of the visitor's address, so we can limit requests without storing the address itself. */
async function visitor() {
  const list = await headers();
  // On Vercel, x-vercel-forwarded-for is set by Vercel itself, so visitors cannot fake it; elsewhere it is ignored. The other headers are only
  // trustworthy behind a proxy that overwrites them; this limit is a speed bump, not the only defence.
  const ip = (process.env.VERCEL ? list.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() : undefined) || list.get('x-real-ip')?.trim() || list.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown';
  return createHash('sha256').update(`the-wok-bookings:${ip}`).digest('hex').slice(0, 32);
}

/** Cloudflare Turnstile: true if the visitor passed the check. Skipped (true) until TURNSTILE_SECRET_KEY is set. */
async function passedBotCheck(token: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token || token.length > 2048) return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', body: new URLSearchParams({ secret, response: token }), signal: AbortSignal.timeout(5000),
    });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch { return false; }
}

const dubaiWhen = (at: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(at) + ' (Dubai time)';

export type BookingResult = { error?: string; reference?: string };

export async function requestBooking(form: FormData): Promise<BookingResult> {
  const text = (key: string) => String(form.get(key) ?? '').trim();
  const date = text('date'), time = text('time'), name = text('name'), notes = text('notes');
  const party = Number(text('guests'));
  const tableId = text('table') ? Number(text('table')) : null;
  const phone = text('phone').replace(/[\s().-]/g, '');

  if (text('website')) return { error: 'We could not send your request. Please call us.' }; // hidden field only bots fill in
  if (!await passedBotCheck(text('cf-turnstile-response'))) return { error: 'We could not check that you are human. Reload the page and try again, or call us.' };
  if (!isBookableDate(date, new Date()) || !validParty(party)) return { error: 'Choose a date and number of guests.' };
  if (tableId !== null && !Number.isInteger(tableId)) return { error: 'Choose a table on the map.' };
  if (!name || name.length > 120) return { error: 'Enter your name.' };
  if (!/^\+?\d{7,15}$/.test(phone)) return { error: 'Enter a phone number we can reach you on.' };
  if (notes.length > 300) return { error: 'Keep your note under 300 characters.' };
  const slot = (await daySlots(date)).find(s => s.time === time);
  if (!slot) return { error: 'Choose a time from the list.' };
  const client = await visitor();
  if (await recentPendingFromClient(client) >= MAX_PENDING_PER_VISITOR) return { error: 'You already have several requests waiting. Please call us.' };
  if (await upcomingCount(phone) >= MAX_UPCOMING_PER_PHONE) return { error: 'This number already has several upcoming bookings. Please call us.' };
  if (tableId !== null && (await tableOptions(slot.at, party)).find(t => t.id === tableId)?.state !== 'free') return { error: 'That table is no longer free. Choose another one.' };

  const reference = await createBooking({ name, phone, party, at: slot.at, notes, tableId, client });
  if (reference) after(() => emailStaff(`New booking request: ${name}, ${party} guests`, [
    `${name} · ${party} ${party === 1 ? 'guest' : 'guests'}`, `${dubaiWhen(slot.at)}`, `Phone: ${phone}`, notes ? `Note: ${notes}` : '', `Reference: ${reference}`,
  ].filter(Boolean)));
  return reference ? { reference } : { error: 'That table has just been taken. Choose another table or time.' };
}

export type TrackResult = { error?: string; booking?: GuestBooking; cancelled?: boolean };

/** Reads the reference and phone fields. The same wording is used whether the reference or the phone was wrong. */
async function guestKey(form: FormData) {
  const reference = String(form.get('reference') ?? '').trim().toUpperCase();
  const phone = String(form.get('phone') ?? '').trim().replace(/[\s().-]/g, '');
  if (!/^WOK-[0-9A-F]{8}$/.test(reference) || !/^\+?\d{7,15}$/.test(phone)) return null;
  return { reference, phone };
}
const NOT_FOUND = 'We could not find a booking with that reference and phone number. Check them and try again, or call us.';

/** "Check my booking": look up one booking by its reference and the phone number it was made with. */
export async function lookupBooking(form: FormData): Promise<TrackResult> {
  if (!await passedBotCheck(String(form.get('cf-turnstile-response') ?? ''))) return { error: 'We could not check that you are human. Reload the page and try again, or call us.' };
  const key = await guestKey(form);
  const booking = key ? await findGuestBooking(key.reference, key.phone) : null;
  return booking ? { booking } : { error: NOT_FOUND };
}

/** A guest cancels their own upcoming booking. Staff are emailed so the table can be given to someone else. */
export async function cancelMyBooking(form: FormData): Promise<TrackResult> {
  // Same bot check as the lookup, so cancel cannot be used to guess references and phone numbers.
  if (!await passedBotCheck(String(form.get('cf-turnstile-response') ?? ''))) return { error: 'We could not check that you are human. Reload the page and try again, or call us.' };
  const key = await guestKey(form);
  if (!key) return { error: NOT_FOUND };
  const before = await findGuestBooking(key.reference, key.phone);
  if (!before?.canCancel || !await cancelGuestBooking(key.reference, key.phone)) return { error: 'This booking can no longer be cancelled online. Please call us.' };
  after(() => emailStaff(`Booking cancelled by guest: ${before.name}`, [`${before.name} · ${before.party} guests`, dubaiWhen(new Date(before.at)), `Table: ${before.table ?? before.area}`, `Reference: ${before.reference}`]));
  return { booking: { ...before, status: 'cancelled', canCancel: false }, cancelled: true };
}
