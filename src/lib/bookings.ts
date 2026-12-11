import 'server-only';
import { randomBytes } from 'node:crypto';
import { sql } from './db';
import { HOLD_MINUTES, MAX_UPCOMING_PER_PHONE, slotsFor, weekday, type Hours, type Status } from './booking-rules';

export async function daySlots(date: string) {
  const rows = await sql`select opens::text, closes::text, is_closed from opening_hours where weekday = ${weekday(date)}`;
  return slotsFor(date, rows[0] as Hours | undefined, new Date());
}

/** Times on this date when at least one big-enough table in the area is free. */
export async function freeTimes(date: string, party: number, area: string) {
  const slots = await daySlots(date);
  if (!slots.length) return [];
  const hold = HOLD_MINUTES * 60_000;
  const rows = await sql`select t.id, b.booking_at from dining_tables t
    left join bookings b on b.table_id = t.id and b.status in ('pending','confirmed','seated')
      and b.booking_at > ${new Date(slots[0].at.getTime() - hold).toISOString()}::timestamptz
      and b.booking_at < ${new Date(slots[slots.length - 1].at.getTime() + hold).toISOString()}::timestamptz
    where t.is_active and t.area = ${area} and t.seats >= ${party}`;
  const tables = new Map<number, number[]>();
  for (const row of rows) {
    const taken = tables.get(row.id) ?? [];
    if (row.booking_at) taken.push(new Date(row.booking_at).getTime());
    tables.set(row.id, taken);
  }
  return slots.filter(slot => [...tables.values()].some(taken => taken.every(at => Math.abs(at - slot.at.getTime()) >= hold))).map(slot => slot.time);
}

export type NewBooking = { name: string; phone: string; party: number; area: string; at: Date; notes: string };

export async function upcomingCount(phone: string) {
  const rows = await sql`select count(*)::int as n from bookings where phone = ${phone} and status in ('pending','confirmed') and booking_at > now()`;
  return rows[0].n as number;
}

/** Save a request on the smallest free table. Returns the reference, or null if no table is free. */
export async function createBooking({ name, phone, party, area, at, notes }: NewBooking): Promise<string | null> {
  const reference = `WOK-${randomBytes(4).toString('hex').toUpperCase()}`;
  const when = at.toISOString();
  // The lock makes bookings queue up, so two people cannot be given the same table.
  const [, rows] = await sql.transaction([
    sql`select pg_advisory_xact_lock(hashtext('bookings'))`,
    sql`insert into bookings (reference, customer_name, phone, party_size, booking_at, area, table_id, notes)
      select ${reference}::text, ${name}::text, ${phone}::text, ${party}::int, ${when}::timestamptz, ${area}::text, t.id, ${notes || null}::text
      from dining_tables t
      where t.is_active and t.area = ${area} and t.seats >= ${party}
        and not exists (select 1 from bookings b where b.table_id = t.id and b.status in ('pending','confirmed','seated')
          and b.booking_at > ${when}::timestamptz - make_interval(mins => ${HOLD_MINUTES}::int)
          and b.booking_at < ${when}::timestamptz + make_interval(mins => ${HOLD_MINUTES}::int))
        and (select count(*) from bookings where phone = ${phone} and status in ('pending','confirmed') and booking_at > now()) < ${MAX_UPCOMING_PER_PHONE}::int
      order by t.seats, t.id limit 1
      returning reference`,
  ], { isolationLevel: 'ReadCommitted' });
  return (rows[0]?.reference as string) ?? null;
}

export type AdminBooking = { id: string; reference: string; customer_name: string; phone: string; party_size: number; booking_at: string; area: string; table_label: string | null; status: Status; notes: string | null };

export async function upcomingBookings() {
  return await sql`select b.id, b.reference, b.customer_name, b.phone, b.party_size, b.booking_at, b.area, t.label as table_label, b.status, b.notes
    from bookings b left join dining_tables t on t.id = b.table_id
    where b.booking_at > now() - interval '12 hours' order by b.booking_at, b.created_at limit 500` as AdminBooking[];
}
