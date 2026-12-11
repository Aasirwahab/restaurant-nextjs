'use server';
import { AREAS, MAX_PARTY, MAX_UPCOMING_PER_PHONE, isBookableDate } from '@/lib/booking-rules';
import { createBooking, daySlots, freeTimes, upcomingCount } from '@/lib/bookings';

// Public: anyone can call these, so every value is checked here.
const validChoice = (date: string, party: number, area: string) =>
  isBookableDate(date, new Date()) && Number.isInteger(party) && party >= 1 && party <= MAX_PARTY && (AREAS as readonly string[]).includes(area);

export async function getTimes(date: string, party: number, area: string): Promise<string[]> {
  return validChoice(date, party, area) ? freeTimes(date, party, area) : [];
}

export type BookingResult = { error?: string; reference?: string };

export async function requestBooking(form: FormData): Promise<BookingResult> {
  const text = (key: string) => String(form.get(key) ?? '').trim();
  const date = text('date'), time = text('time'), area = text('area'), name = text('name'), notes = text('notes');
  const party = Number(text('guests'));
  const phone = text('phone').replace(/[\s().-]/g, '');

  if (text('website')) return { error: 'We could not send your request. Please call us.' }; // hidden field only bots fill in
  if (!validChoice(date, party, area)) return { error: 'Choose a date, area and number of guests.' };
  if (!name || name.length > 120) return { error: 'Enter your name.' };
  if (!/^\+?\d{7,15}$/.test(phone)) return { error: 'Enter a phone number we can reach you on.' };
  if (notes.length > 300) return { error: 'Keep your note under 300 characters.' };
  const slot = (await daySlots(date)).find(s => s.time === time);
  if (!slot) return { error: 'Choose a time from the list.' };
  if (await upcomingCount(phone) >= MAX_UPCOMING_PER_PHONE) return { error: 'This number already has several upcoming bookings. Please call us.' };

  const reference = await createBooking({ name, phone, party, area, at: slot.at, notes });
  return reference ? { reference } : { error: 'That table has just been taken. Choose another time or area.' };
}
