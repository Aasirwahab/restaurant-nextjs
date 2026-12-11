// Booking rules shared by the website form, the server and the admin. No imports, so it runs anywhere.
export const AREAS = ['Terrace', 'Bar counter', 'Lounge', 'Sunset deck'] as const;
export const SLOT_MINUTES = 30;
export const LAST_SEATING_MINUTES = 60; // before closing
export const HOLD_MINUTES = 120; // how long a booking keeps its table
export const DAYS_AHEAD = 30;
export const MAX_PARTY = 20;
export const MAX_UPCOMING_PER_PHONE = 3;
export const MAX_PENDING_PER_VISITOR = 3; // per day
export const SPARE_SEATS = 2; // a table may have this many empty seats unless nothing smaller is free

export type Hours = { opens: string | null; closes: string | null; is_closed: boolean };
export type TableState = 'idle' | 'free' | 'taken' | 'small' | 'large';
export type TableOption = { id: number; label: string; area: string; seats: number; state: TableState };

/** Which tables a group may pick: big enough, free, and not much bigger than the smallest free fit. */
export function tableStates(tables: { seats: number; taken: boolean }[], party: number): TableState[] {
  const fits = tables.filter(t => !t.taken && t.seats >= party).map(t => t.seats);
  const smallest = fits.length ? Math.min(...fits) : 0;
  return tables.map(t => t.taken ? 'taken' : t.seats < party ? 'small' : t.seats - party > SPARE_SEATS && t.seats > smallest ? 'large' : 'free');
}

export type Status = 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show';

/** Where staff can move a booking next. Finished bookings stay finished, so a freed table is never taken back. */
export const NEXT_STATUS: Record<Status, Status[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['seated', 'no_show', 'cancelled'],
  seated: ['completed'],
  completed: [], cancelled: [], no_show: [],
};

// Dubai has no daylight saving, so +04:00 is always right.
export const dubaiDate = (at: Date) => new Date(at.getTime() + 4 * 3_600_000).toISOString().slice(0, 10);
export const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
export const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

export function isBookableDate(date: string, now: Date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || addDays(date, 0) !== date) return false;
  return date >= dubaiDate(now) && date <= addDays(dubaiDate(now), DAYS_AHEAD);
}

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** Future start times for one day's opening hours. Closing at or before opening means after midnight. */
export function slotsFor(date: string, hours: Hours | undefined, now: Date) {
  if (!hours || hours.is_closed || !hours.opens || !hours.closes) return [];
  const opens = toMinutes(hours.opens);
  const closes = toMinutes(hours.closes) + (toMinutes(hours.closes) <= opens ? 1440 : 0);
  const midnight = Date.parse(`${date}T00:00:00+04:00`);
  const slots: { time: string; at: Date }[] = [];
  for (let minute = opens; minute <= closes - LAST_SEATING_MINUTES; minute += SLOT_MINUTES) {
    const at = new Date(midnight + minute * 60_000);
    const time = `${String(Math.floor(minute / 60) % 24).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
    if (at > now) slots.push({ time, at });
  }
  return slots;
}
