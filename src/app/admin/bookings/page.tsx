import type { Metadata } from 'next';
import { upcomingBookings } from '@/lib/bookings';
import { staffWithRole } from '@/lib/staff';
import { StatusButtons } from './status-buttons';

export const metadata: Metadata = { title: 'Bookings' };

const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'long', day: 'numeric', month: 'long' });
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit' });
const statusName = { pending: 'Waiting', confirmed: 'Confirmed', seated: 'Seated', completed: 'Completed', cancelled: 'Cancelled', no_show: 'No-show' };
// wa.me needs the country code; local numbers starting with 0 are UAE ones.
const whatsapp = (phone: string) => `https://wa.me/${phone.replace(/^\+|^00/, '').replace(/^0/, '971')}`;

export default async function BookingsPage() {
 if (!await staffWithRole('owner', 'staff')) return null;
 const bookings = await upcomingBookings();
 const waiting = bookings.filter(b => b.status === 'pending').length;
 const days = Map.groupBy(bookings, b => day.format(new Date(b.booking_at)));
 return <>
  <h1 className="text-2xl font-bold">Bookings</h1>
  <p className="mb-6 text-sm text-stone-600">{waiting} waiting for confirmation. Times are Dubai time.</p>
  {!bookings.length && <p>No upcoming bookings.</p>}
  {[...days].map(([name, list]) => <section key={name} className="mb-6">
   <h2 className="mb-2 font-bold">{name}</h2>
   <ul className="divide-y divide-stone-100 rounded-lg bg-white text-sm shadow-sm">{list.map(b => <li key={b.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 p-3">
    <span className="text-base font-bold tabular-nums">{clock.format(new Date(b.booking_at))}</span>
    <div className="min-w-48 flex-1">
     <div className="font-semibold">{b.customer_name} · {b.party_size} {b.party_size === 1 ? 'guest' : 'guests'}</div>
     <div className="text-stone-500">{b.area}{b.table_label ? ` · table ${b.table_label}` : ''} · {b.reference}</div>
     {b.notes && <div className="text-stone-700">“{b.notes}”</div>}
    </div>
    <div><a href={`tel:${b.phone}`} className="font-medium hover:underline">{b.phone}</a> · <a href={whatsapp(b.phone)} target="_blank" rel="noreferrer" className="text-[var(--crimson)] hover:underline">WhatsApp</a></div>
    <span className="w-24 text-stone-500">{statusName[b.status]}</span>
    <StatusButtons id={b.id} status={b.status} name={b.customer_name}/>
   </li>)}</ul>
  </section>)}
 </>;
}
