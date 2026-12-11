'use server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireRole } from '@/lib/staff';
import { MAX_PARTY, NEXT_STATUS, addDays, dubaiDate, type Status, type TableOption } from '@/lib/booking-rules';
import { daySlots, moveBooking as moveInDb, staffCreateBooking, tableOptions } from '@/lib/bookings';

/** Move a booking to its next status. Owner and staff. */
export async function setBookingStatus(id: string, from: Status, to: Status): Promise<{ error?: string }> {
  await requireRole('owner', 'staff');
  if (!NEXT_STATUS[from]?.includes(to)) return { error: 'That change is not allowed.' };
  const rows = await sql`update bookings set status=${to}, updated_at=now() where id=${id} and status=${from} returning id`;
  revalidatePath('/admin/bookings');
  return rows.length ? {} : { error: 'Someone else already changed this booking.' };
}

const isId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
const validParty = (party: number) => Number.isInteger(party) && party >= 1 && party <= MAX_PARTY;
// Staff may book further ahead than guests, but not in the past.
const validDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && addDays(date, 0) === date && date >= dubaiDate(new Date()) && date <= addDays(dubaiDate(new Date()), 365);

async function slotAt(date: string, time: string) {
  return validDate(date) ? (await daySlots(date)).find(s => s.time === time)?.at : undefined;
}

/** Times still to come on this date. */
export async function staffTimes(date: string): Promise<string[]> {
  await requireRole('owner', 'staff');
  return validDate(date) ? (await daySlots(date)).map(s => s.time) : [];
}

/** Tables for a group at a time. Staff may give a group a bigger table, so only taken and too-small ones are off. */
export async function staffTables(date: string, time: string, party: number, exclude: string | null): Promise<TableOption[]> {
  await requireRole('owner', 'staff');
  const at = await slotAt(date, time);
  if (!at || !validParty(party) || (exclude && !isId(exclude))) return [];
  return (await tableOptions(at, party, exclude)).map(t => t.state === 'large' ? { ...t, state: 'free' } : t);
}

export type StaffResult = { error?: string; reference?: string };

/** A phone booking (confirmed) or a walk-in seated now. */
export async function addStaffBooking(form: FormData): Promise<StaffResult> {
  await requireRole('owner', 'staff');
  const text = (key: string) => String(form.get(key) ?? '').trim();
  const walkIn = text('kind') === 'walkin';
  const party = Number(text('guests'));
  const tableId = text('table') ? Number(text('table')) : null;
  const name = text('name') || (walkIn ? 'Walk-in' : '');
  const phone = text('phone').replace(/[\s().-]/g, '') || (walkIn ? 'walk-in' : '');
  const notes = text('notes');

  if (!validParty(party)) return { error: 'Choose the number of guests.' };
  if (tableId !== null && !Number.isInteger(tableId)) return { error: 'Choose a table.' };
  if (walkIn && tableId === null) return { error: 'Choose the table you are seating them at.' };
  if (!name || name.length > 120) return { error: 'Enter the guest’s name.' };
  if (phone !== 'walk-in' && !/^\+?\d{7,15}$/.test(phone)) return { error: 'Enter a phone number with 7 to 15 digits.' };
  if (notes.length > 300) return { error: 'Keep the note under 300 characters.' };
  const at = walkIn ? new Date() : await slotAt(text('date'), text('time'));
  if (!at) return { error: 'Choose a date and a time within opening hours.' };

  const reference = await staffCreateBooking({ name, phone, party, at, notes, tableId, status: walkIn ? 'seated' : 'confirmed' });
  revalidatePath('/admin/bookings');
  return reference ? { reference } : { error: tableId === null ? 'No table big enough is free then.' : 'That table is not free then, or is too small.' };
}

/** Move a booking to another time and/or table. */
export async function moveStaffBooking(id: string, date: string, time: string, tableId: number | null): Promise<{ error?: string }> {
  await requireRole('owner', 'staff');
  if (!isId(id)) return { error: 'Booking not found.' };
  if (tableId !== null && !Number.isInteger(tableId)) return { error: 'Choose a table.' };
  const at = await slotAt(date, time);
  if (!at) return { error: 'Choose a date and a time within opening hours.' };
  const moved = await moveInDb(id, at, tableId);
  revalidatePath('/admin/bookings');
  return moved ? {} : { error: 'That table is not free then, or the booking is already finished.' };
}
