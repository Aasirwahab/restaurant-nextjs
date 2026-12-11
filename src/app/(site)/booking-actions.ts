'use server';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { MAX_PARTY, MAX_PENDING_PER_VISITOR, MAX_UPCOMING_PER_PHONE, isBookableDate, type TableOption } from '@/lib/booking-rules';
import { createBooking, daySlots, freeTimes, recentPendingFromClient, tableOptions, upcomingCount } from '@/lib/bookings';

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
  return reference ? { reference } : { error: 'That table has just been taken. Choose another table or time.' };
}
