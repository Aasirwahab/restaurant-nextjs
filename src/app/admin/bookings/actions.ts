'use server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireRole } from '@/lib/staff';
import { NEXT_STATUS, type Status } from '@/lib/booking-rules';

/** Move a booking to its next status. Owner and staff. */
export async function setBookingStatus(id: string, from: Status, to: Status): Promise<{ error?: string }> {
  await requireRole('owner', 'staff');
  if (!NEXT_STATUS[from]?.includes(to)) return { error: 'That change is not allowed.' };
  const rows = await sql`update bookings set status=${to}, updated_at=now() where id=${id} and status=${from} returning id`;
  revalidatePath('/admin/bookings');
  return rows.length ? {} : { error: 'Someone else already changed this booking.' };
}
