import type { Metadata } from 'next';
import Link from 'next/link';
import { AREAS, addDays, dubaiDate, type Status } from '@/lib/booking-rules';
import { allSlots, dayBookings, roomAt, waitingBookings, type AdminBooking, type RoomTable } from '@/lib/bookings';
import { staffWithRole } from '@/lib/staff';
import { StatusButtons } from './status-buttons';
import { AddBooking } from './add-booking';
import { MoveBooking } from './move-booking';

export const metadata: Metadata = { title: 'Bookings' };

const dayName = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'long', day: 'numeric', month: 'long' });
const shortDay = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'short', day: 'numeric', month: 'short' });
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit' });
const statusName: Record<Status, string> = { pending: 'Waiting', confirmed: 'Confirmed', seated: 'Seated', completed: 'Completed', cancelled: 'Cancelled', no_show: 'No-show' };
// wa.me needs the country code; local numbers starting with 0 are UAE ones.
// The service day runs to 05:00, so a 00:30 booking belongs to the evening before.
const serviceDate = (at: string) => dubaiDate(new Date(new Date(at).getTime() - 5 * 3_600_000));
const whatsapp = (phone: string, text: string) => `https://wa.me/${phone.replace(/^\+|^00/, '').replace(/^0/, '971')}?text=${encodeURIComponent(text)}`;
const whenText = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

/** The message staff send on WhatsApp, written for where the booking is now. They press send themselves. */
function messageFor(b: AdminBooking) {
 const guests = `${b.party_size} ${b.party_size === 1 ? 'guest' : 'guests'}`;
 const where = b.table_label ? `table ${b.table_label} (${b.area})` : b.area;
 const when = whenText.format(new Date(b.booking_at));
 if (b.status === 'confirmed') return { label: 'Send confirmation', text: `Hello ${b.customer_name}, your table at The Wok is confirmed: ${guests}, ${where}, ${when}. Reference ${b.reference}. We look forward to seeing you! If anything changes, just reply here.` };
 if (b.status === 'cancelled') return { label: 'WhatsApp', text: `Hello ${b.customer_name}, your booking at The Wok for ${when} (reference ${b.reference}) has been cancelled. Reply here if you would like to book another time.` };
 return { label: 'WhatsApp', text: `Hello ${b.customer_name}, this is The Wok. We received your table request for ${guests} on ${when} (reference ${b.reference}). We will confirm it shortly.` };
}
const tableLook: Record<string, string> = {
 free: 'border-emerald-300 bg-emerald-50',
 pending: 'border-amber-300 bg-amber-50',
 confirmed: 'border-sky-300 bg-sky-50',
 seated: 'border-rose-300 bg-rose-50',
};

type Search = Promise<{ date?: string; time?: string; table?: string }>;

export default async function BookingsPage({ searchParams }: { searchParams: Search }) {
 if (!await staffWithRole('owner', 'staff')) return null;
 const query = await searchParams;
 const today = dubaiDate(new Date());
 const date = query.date && /^\d{4}-\d{2}-\d{2}$/.test(query.date) && addDays(query.date, 0) === query.date ? query.date : today;
 const slots = await allSlots(date);
 const slot = slots.find(s => s.time === query.time);
 // Today opens on "now"; other days on the chosen time, else 19:00, else the first time of the day.
 const showNow = !slot && date === today;
 const at = slot?.at ?? (showNow ? new Date() : (slots.find(s => s.time === '19:00') ?? slots[0])?.at);
 const time = slot?.time ?? (showNow ? 'now' : (slots.find(s => s.time === '19:00') ?? slots[0])?.time ?? '');
 const [room, list, waiting] = await Promise.all([at ? roomAt(at) : Promise.resolve([]), dayBookings(date), waitingBookings()]);
 const link = (d: string, t?: string) => `/admin/bookings?date=${d}${t ? `&time=${t}` : ''}`;
 const free = room.filter(t => !t.bookings.length).length;

 return <>
  <div className="flex flex-wrap items-end justify-between gap-4">
   <div>
    <h1 className="text-2xl font-bold">Bookings</h1>
    <p className="text-sm text-stone-600">{waiting.length} waiting for confirmation. Times are Dubai time.</p>
   </div>
   <a href="#add" className="rounded bg-[var(--crimson)] px-4 py-2 text-sm font-semibold text-white">+ Add booking</a>
  </div>

  {waiting.length > 0 && <section className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3" aria-labelledby="waiting-title">
   <h2 id="waiting-title" className="mb-2 font-bold">Waiting for confirmation</h2>
   <ul className="divide-y divide-amber-200 text-sm">{waiting.map(b => <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2">
    <Link href={link(serviceDate(b.booking_at), clock.format(new Date(b.booking_at)))} className="w-32 font-semibold hover:underline">{shortDay.format(new Date(b.booking_at))} · {clock.format(new Date(b.booking_at))}</Link>
    <span className="min-w-40 flex-1">{b.customer_name} · {b.party_size} · {b.table_label ? `table ${b.table_label}` : b.area}</span>
    <Phone b={b}/>
    <StatusButtons id={b.id} status={b.status} name={b.customer_name}/>
   </li>)}</ul>
  </section>}

  <section className="mt-6 rounded-lg bg-white p-4 shadow-sm" aria-labelledby="room-title">
   <form className="flex flex-wrap items-end gap-3" action="/admin/bookings">
    <label className="text-sm">Date<input type="date" name="date" defaultValue={date} className="mt-1 block rounded border border-stone-300 px-2 py-1"/></label>
    <label className="text-sm">Time<select name="time" defaultValue={time} className="mt-1 block rounded border border-stone-300 px-2 py-1">
     {date === today && <option value="now">Now</option>}
     {slots.map(s => <option key={s.time} value={s.time}>{s.time}</option>)}
    </select></label>
    <button className="rounded border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-100">Show</button>
    <nav className="ml-auto flex gap-2 text-sm" aria-label="Change day">
     <Link className="rounded border border-stone-300 px-3 py-1.5 hover:bg-stone-100" href={link(addDays(date, -1))}>← Day before</Link>
     <Link className="rounded border border-stone-300 px-3 py-1.5 hover:bg-stone-100" href={link(today)}>Today</Link>
     <Link className="rounded border border-stone-300 px-3 py-1.5 hover:bg-stone-100" href={link(addDays(date, 1))}>Next day →</Link>
    </nav>
   </form>

   <h2 id="room-title" className="mt-5 font-bold">{at ? <>The room on {dayName.format(at)} at {showNow ? `${clock.format(at)} (now)` : time}</> : <>Closed on {dayName.format(new Date(`${date}T12:00:00+04:00`))}</>}</h2>
   {at && <>
    <p className="text-sm text-stone-600">{free} of {room.length} tables free. A booking holds its table for 2 hours.</p>
    <Legend/>
    <div className="mt-3 grid gap-4 md:grid-cols-2">{AREAS.map(area => <div key={area} className="rounded-lg border border-stone-200 p-3">
     <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-stone-500">{area}</h3>
     <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{room.filter(t => t.area === area).map(t => <TableCard key={t.id} table={t} href={`${link(date, showNow ? undefined : time)}&table=${t.id}#add`}/>)}</div>
    </div>)}</div>
   </>}
  </section>

  <section id="add" className="mt-6 scroll-mt-4 rounded-lg bg-white p-4 shadow-sm" aria-labelledby="add-title">
   <h2 id="add-title" className="font-bold">Add a booking</h2>
   <AddBooking key={`${date}-${time}-${query.table ?? ''}`} date={date >= today ? date : today} time={showNow ? '' : time} tableId={query.table ? Number(query.table) : null} tables={room.map(t => ({ id: t.id, label: t.label, area: t.area, seats: t.seats }))}/>
  </section>

  <section className="mt-6" aria-labelledby="day-title">
   <h2 id="day-title" className="mb-2 font-bold">All bookings on {dayName.format(new Date(`${date}T12:00:00+04:00`))}</h2>
   {!list.length && <p className="text-sm text-stone-600">No bookings this day.</p>}
   <ul className="divide-y divide-stone-100 rounded-lg bg-white text-sm shadow-sm">{list.map(b => <BookingRow key={b.id} b={b}/>)}</ul>
  </section>
 </>;
}

function Phone({ b }: { b: AdminBooking }) {
 if (b.phone === 'walk-in') return <span className="text-stone-500">Walk-in</span>;
 const { label, text } = messageFor(b);
 return <span><a href={`tel:${b.phone}`} className="font-medium hover:underline">{b.phone}</a> · <a href={whatsapp(b.phone, text)} target="_blank" rel="noreferrer" className="font-semibold text-[var(--crimson)] hover:underline">{label}</a></span>;
}

function Legend() {
 return <ul className="mt-2 flex flex-wrap gap-3 text-xs text-stone-600" aria-label="Colours">
  {[['free', 'Free'], ['pending', 'Waiting'], ['confirmed', 'Confirmed'], ['seated', 'Seated']].map(([k, v]) => <li key={k} className="flex items-center gap-1"><span className={`inline-block size-3 rounded border ${tableLook[k]}`}/>{v}</li>)}
 </ul>;
}

function TableCard({ table, href }: { table: RoomTable; href: string }) {
 const first = table.bookings[0];
 const head = <div className="flex items-baseline justify-between"><span className="text-lg font-bold">{table.label}</span><span className="text-xs text-stone-500">{table.seats} seats</span></div>;
 if (!first) return <Link href={href} className={`block rounded-lg border-2 p-2 hover:shadow ${tableLook.free}`} aria-label={`Table ${table.label}, ${table.seats} seats, free. Add a booking here.`}>
  {head}<div className="text-xs font-semibold text-emerald-800">Free · + Add</div>
 </Link>;
 return <div className={`rounded-lg border-2 p-2 ${tableLook[first.status]}`}>
  {head}
  {table.bookings.map(b => <div key={b.id} className="text-xs leading-snug">
   <span className="font-semibold tabular-nums">{clock.format(new Date(b.booking_at))}</span> {b.customer_name} · {b.party_size}
   <span className="block text-stone-600">{statusName[b.status]}</span>
  </div>)}
 </div>;
}

function BookingRow({ b }: { b: AdminBooking }) {
 const live = b.status === 'pending' || b.status === 'confirmed' || b.status === 'seated';
 return <li className="flex flex-wrap items-center gap-x-5 gap-y-2 p-3">
  <span className="text-base font-bold tabular-nums">{clock.format(new Date(b.booking_at))}</span>
  <div className="min-w-48 flex-1">
   <div className="font-semibold">{b.customer_name} · {b.party_size} {b.party_size === 1 ? 'guest' : 'guests'}</div>
   <div className="text-stone-500">{b.area}{b.table_label ? ` · table ${b.table_label}` : ''} · {b.reference}</div>
   {b.notes && <div className="text-stone-700">“{b.notes}”</div>}
  </div>
  <Phone b={b}/>
  <span className="w-24 text-stone-500">{statusName[b.status]}</span>
  <StatusButtons id={b.id} status={b.status} name={b.customer_name}/>
  {live && <MoveBooking id={b.id} name={b.customer_name} party={b.party_size} date={serviceDate(b.booking_at)} time={clock.format(new Date(b.booking_at))}/>}
 </li>;
}
