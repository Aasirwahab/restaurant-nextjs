'use client';
import { useState, useTransition } from 'react';
import Link from 'next/link';
import { cancelMyBooking, lookupBooking, type TrackResult } from '@/app/(site)/booking-actions';
import { Turnstile } from '@/components/turnstile';
import type { Status } from '@/lib/booking-rules';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const when = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const message: Record<Status, [string, string]> = {
 pending: ['Waiting for confirmation', 'We have your request. Our team will contact you by phone or WhatsApp to confirm your table.'],
 confirmed: ['Confirmed', 'Your table is confirmed. We look forward to seeing you.'],
 seated: ['Seated', 'You are at your table. Enjoy your evening.'],
 completed: ['Completed', 'Thank you for visiting The Wok.'],
 cancelled: ['Cancelled', 'This booking is cancelled. You are welcome to book another table any time.'],
 no_show: ['Marked as not attended', 'We did not see you for this booking. Please call us if this is a mistake.'],
};

export function TrackBooking({ initialRef }: { initialRef: string }) {
 const [reference, setReference] = useState(initialRef);
 const [phone, setPhone] = useState('');
 const [token, setToken] = useState('');
 const [round, setRound] = useState(0); // a fresh bot check for each lookup, because a token works once
 const [result, setResult] = useState<TrackResult>({});
 const [busy, start] = useTransition();
 const waiting = !!SITE_KEY && !token;

 const data = () => { const form = new FormData(); form.set('reference', reference); form.set('phone', phone); form.set('cf-turnstile-response', token); return form; };
 const booking = result.booking;
 return <div className="track-card">
  {!booking && <form onSubmit={e => { e.preventDefault(); start(async () => { setResult(await lookupBooking(data())); setToken(''); setRound(r => r + 1); }); }}>
   <label>Booking reference<input value={reference} onChange={e => setReference(e.target.value.toUpperCase())} placeholder="WOK-1A2B3C4D" autoComplete="off" required maxLength={12}/></label>
   <label>Phone number<input value={phone} onChange={e => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+971 50 123 4567" required/></label>
   {SITE_KEY && <Turnstile key={round} siteKey={SITE_KEY} onToken={setToken}/>}
   <button className="track-primary" disabled={busy || waiting}>{busy ? 'Looking…' : waiting ? 'Checking you are human…' : 'Find my booking'}</button>
   {result.error && <p role="alert" className="track-alert">{result.error}</p>}
  </form>}

  {booking && <div role="status">
   <p className="track-status" data-status={booking.status}>{message[booking.status][0]}</p>
   <p>{message[booking.status][1]}</p>
   <dl>
    <div><dt>Name</dt><dd>{booking.name}</dd></div>
    <div><dt>When</dt><dd>{when.format(new Date(booking.at))} (Dubai time)</dd></div>
    <div><dt>Guests</dt><dd>{booking.party}</dd></div>
    <div><dt>Table</dt><dd>{booking.table ? `${booking.table} · ${booking.area}` : booking.area}</dd></div>
    <div><dt>Reference</dt><dd>{booking.reference}</dd></div>
    {booking.notes && <div><dt>Your note</dt><dd>{booking.notes}</dd></div>}
   </dl>
   {booking.canCancel && SITE_KEY && <Turnstile key={round} siteKey={SITE_KEY} onToken={setToken}/>}
   {booking.canCancel && <button className="track-cancel" disabled={busy || waiting} onClick={() => {
    if (!confirm('Cancel this booking? Your table will be given to someone else.')) return;
    start(async () => { const next = await cancelMyBooking(data()); setResult(next.error ? { ...next, booking } : next); setToken(''); setRound(r => r + 1); });
   }}>{busy ? 'Cancelling…' : waiting ? 'Checking you are human…' : 'Cancel this booking'}</button>}
   {booking.canCancel && <p className="track-note">Need a different time? Cancel this one and book a new table, or call us and we will move it.</p>}
   {result.error && <p role="alert" className="track-alert">{result.error}</p>}
   <button className="track-link" onClick={() => { setResult({}); setPhone(''); }}>Look up another booking</button>
   <Link className="track-link" href="/#booking">Book a table</Link>
  </div>}
 </div>;
}
